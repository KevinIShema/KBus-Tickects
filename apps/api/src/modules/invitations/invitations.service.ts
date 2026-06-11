import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { AcceptInvitationDto } from "./dto/accept-invitation.dto";
import { CreateDriverInvitationDto } from "./dto/create-driver-invitation.dto";

@Injectable()
export class InvitationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  private hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
  }

  private createInviteToken() {
    return randomBytes(32).toString("base64url");
  }

  private createInviteLink(token: string) {
    const appUrl =
      process.env.OPERATOR_PORTAL_URL ||
      process.env.KBUS_APP_URL ||
      "http://localhost:3002";

    const cleanAppUrl = appUrl.endsWith("/")
      ? appUrl.slice(0, -1)
      : appUrl;

    return `${cleanAppUrl}/accept-invite?token=${token}`;
  }

  async createDriverInvitation(
    dto: CreateDriverInvitationDto,
    actor: AuthUserPayload
  ) {

    const invitedRole = dto.role || "DRIVER";

    const invitedRoleLabel =
      invitedRole === "OPERATOR_ADMIN"
        ? "operator admin"
        : invitedRole === "TRIP_STAFF"
          ? "trip staff"
          : "driver";

    if (actor.role !== "OPERATOR_ADMIN") {
      throw new ForbiddenException("Only operator admins can invite staff members");
    }

    if (!actor.operatorId) {
      throw new BadRequestException("Operator admin is not linked to an operator");
    }

    const operator = await this.prisma.operator.findUnique({
      where: {
        id: actor.operatorId
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    if (operator.status !== "APPROVED") {
      throw new BadRequestException(
        `Operator is not approved. Current status: ${operator.status}`
      );
    }

    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: dto.email
      }
    });

    if (existingUser) {
      const existingMembership = await this.prisma.operatorStaff.findUnique({
        where: {
          userId_operatorId_role: {
            userId: existingUser.id,
            operatorId: actor.operatorId,
            role: invitedRole
          }
        }
      });

      if (existingMembership) {
        throw new BadRequestException(
          `This user is already linked as ${invitedRoleLabel} for your operator`
        );
      }
    }

    const existingPendingInvite = await this.prisma.staffInvitation.findFirst({
      where: {
        email: dto.email,
        operatorId: actor.operatorId,
        role: invitedRole,
        status: "PENDING",
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (existingPendingInvite) {
      throw new BadRequestException(
        "A pending invitation already exists for this email"
      );
    }

    const rawToken = this.createInviteToken();
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invitation = await this.prisma.staffInvitation.create({
      data: {
        email: dto.email,
        phoneNumber: dto.phoneNumber,
        fullName: dto.fullName,
        role: invitedRole,
        operatorId: actor.operatorId,
        tokenHash,
        status: "PENDING",
        expiresAt,
        invitedByUserId: actor.sub
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action:
        invitedRole === "OPERATOR_ADMIN"
          ? "OPERATOR_ADMIN_INVITATION_CREATED"
          : invitedRole === "TRIP_STAFF"
            ? "TRIP_STAFF_INVITATION_CREATED"
            : "DRIVER_INVITATION_CREATED",
            
      entityType: "StaffInvitation",
      entityId: invitation.id,
      metadata: {
        email: invitation.email,
        fullName: invitation.fullName,
        operatorId: invitation.operatorId,
        role: invitation.role,
        existingUserId: existingUser?.id ?? null,
        expiresAt: invitation.expiresAt
      }
    });

    return {
      id: invitation.id,
      email: invitation.email,
      fullName: invitation.fullName,
      phoneNumber: invitation.phoneNumber,
      role: invitation.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      inviteLink: this.createInviteLink(rawToken),
      message: existingUser
        ? "Invitation created for an existing user. They will be linked to your operator after accepting."
        : "Invitation created. Email sending will be connected later."
    };
  }

  
  async createOperatorAdminInvitation(
    operatorId: string,
    dto: CreateDriverInvitationDto,
    actor: AuthUserPayload
  ) {
    const operator = await this.prisma.operator.findUnique({
      where: {
        id: operatorId
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = this.hashToken(token);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await this.prisma.staffInvitation.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phoneNumber: dto.phoneNumber,
        role: "OPERATOR_ADMIN",
        operatorId: operatorId,
        tokenHash,
        expiresAt,
        status: "PENDING"
      }
    });

    await this.prisma.auditLog.create({
      data: {
        actorUserId: actor.sub,
        action: "OPERATOR_ADMIN_INVITED",
        entityType: "StaffInvitation",
        entityId: invitation.id,
        metadata: {
          operatorId: operatorId,
          email: dto.email
        }
      }
    });

    return {
      success: true,
      invitationId: invitation.id,
      inviteLink: `${process.env.API_BASE_URL}/api/auth/accept-invitation?token=${token}`
      // inviteLink: `${process.env.API_BASE_URL}/api/auth/accept-invitation?token=${token}`


    };
  }






  

  async findMyDriverInvitations(actor: AuthUserPayload) {
    if (actor.role !== "OPERATOR_ADMIN" || !actor.operatorId) {
      throw new ForbiddenException("Only operator admins can view staff invitations");
    }

    return this.prisma.staffInvitation.findMany({
      where: {
        operatorId: actor.operatorId,
      },
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        fullName: true,
        role: true,
        status: true,
        expiresAt: true,
        acceptedAt: true,
        createdAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async revokeDriverInvitation(invitationId: string, actor: AuthUserPayload) {
    if (actor.role !== "OPERATOR_ADMIN" || !actor.operatorId) {
      throw new ForbiddenException("Only operator admins can revoke staff invitations");
    }

    const invitation = await this.prisma.staffInvitation.findFirst({
      where: {
        id: invitationId,
        operatorId: actor.operatorId,
      }
    });

    if (!invitation) {
      throw new NotFoundException("Invitation not found");
    }

    if (invitation.status !== "PENDING") {
      throw new BadRequestException(`Invitation is already ${invitation.status}`);
    }

    const updated = await this.prisma.staffInvitation.update({
      where: {
        id: invitation.id
      },
      data: {
        status: "REVOKED"
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action:
        invitation.role === "OPERATOR_ADMIN"
          ? "OPERATOR_ADMIN_INVITATION_REVOKED"
          : invitation.role === "TRIP_STAFF"
            ? "TRIP_STAFF_INVITATION_REVOKED"
            : "DRIVER_INVITATION_REVOKED",
            
      entityType: "StaffInvitation",
      entityId: invitation.id,
      metadata: {
        email: invitation.email,
        role: invitation.role,
        operatorId: invitation.operatorId
      }

    });

    return updated;
  }


  // ADMIN: Get all invitations
  async findAllInvitations() {
    return this.prisma.staffInvitation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        operator: true
      }
    });
  }

  // ADMIN: Revoke any invitation
  async adminRevokeInvitation(id: string) {
    return this.prisma.staffInvitation.update({
      where: { id },
      data: { status: "REVOKED" }
    });
  }

  



  // async createOperatorAdminInvitation(
  //   operatorId: string,
  //   dto: CreateDriverInvitationDto,
  //   actor: AuthUserPayload
  // ) {
  //   const operator = await this.prisma.operator.findUnique({
  //     where: {
  //       id: operatorId
  //     }
  //   });

  //   if (!operator) {
  //     throw new NotFoundException("Operator not found");
  //   }

  //   if (operator.status !== "APPROVED") {
  //     throw new BadRequestException(
  //       `Operator is not approved. Current status: ${operator.status}`
  //     );
  //   }

  //   return this.createDriverInvitation(
  //     {
  //       ...dto,
  //       role: "OPERATOR_ADMIN"
  //     },
  //     {
  //       ...actor,
  //       role: "OPERATOR_ADMIN",
  //       operatorId
  //     }
  //   );
  // }

















  async acceptInvitation(dto: AcceptInvitationDto) {
    const tokenHash = this.hashToken(dto.token);

    const invitation = await this.prisma.staffInvitation.findUnique({
      where: {
        tokenHash
      }
    });

    if (!invitation) {
      throw new NotFoundException("Invitation not found");
    }

    if (invitation.status !== "PENDING") {
      throw new BadRequestException(`Invitation is ${invitation.status}`);
    }

    if (invitation.expiresAt <= new Date()) {
      await this.prisma.staffInvitation.update({
        where: {
          id: invitation.id
        },
        data: {
          status: "EXPIRED"
        }
      });

      throw new BadRequestException("Invitation has expired");
    }

    if (!invitation.operatorId) {
      throw new BadRequestException("Invitation is not linked to an operator");
    }

    const invitationOperatorId = invitation.operatorId;

    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: invitation.email
      }
    });

    return this.prisma.$transaction(async (tx) => {
      let user;

      if (existingUser) {
        if (existingUser.role === "PLATFORM_ADMIN") {
          throw new BadRequestException(
            "A platform admin account cannot accept operator staff invitations."
          );
        }

        if (
          existingUser.operatorId &&
          existingUser.operatorId !== invitationOperatorId
        ) {
          throw new BadRequestException(
            "This user is already linked to another operator."
          );
        }

        const existingMembership = await tx.operatorStaff.findUnique({
          where: {
            userId_operatorId_role: {
              userId: existingUser.id,
              operatorId: invitationOperatorId,
              role: invitation.role
            }
          }
        });

        if (existingMembership) {
          throw new BadRequestException(
            "This user is already linked to this operator with this role"
          );
        }

        user = await tx.user.update({
          where: {
            id: existingUser.id
          },
          data: {
            fullName: existingUser.fullName || invitation.fullName,
            phoneNumber: existingUser.phoneNumber || invitation.phoneNumber || existingUser.phoneNumber,
            role: invitation.role,
            operatorId: invitationOperatorId,
            isActive: true,
            mustChangePassword: false
          }
        });

        await tx.operatorStaff.create({
          data: {
            userId: user.id,
            operatorId: invitationOperatorId,
            role: invitation.role,
            isActive: true
          }
        });
      } else {
        let finalPhoneNumber = invitation.phoneNumber;

        if (finalPhoneNumber) {
          const existingPhone = await tx.user.findUnique({
            where: {
              phoneNumber: finalPhoneNumber
            }
          });

          if (existingPhone) {
            throw new BadRequestException(
              "This phone number is already linked to another account. Use the existing account email or ask the operator to invite with a different phone number."
            );
          }
        }

        if (!finalPhoneNumber) {
          finalPhoneNumber = `INV-${invitation.email}`;
        }

        const passwordHash = await bcrypt.hash(dto.password, 12);

        user = await tx.user.create({
          data: {
            fullName: invitation.fullName,
            email: invitation.email,
            phoneNumber: finalPhoneNumber,
            passwordHash,
            role: invitation.role,
            operatorId: invitationOperatorId,
            isActive: true,
            mustChangePassword: false
          }
        });

        await tx.operatorStaff.create({
          data: {
            userId: user.id,
            operatorId: invitationOperatorId,
            role: invitation.role,
            isActive: true
          }
        });
      }

      await tx.staffInvitation.update({
        where: {
          id: invitation.id
        },
        data: {
          status: "ACCEPTED",
          acceptedAt: new Date()
        }
      });

      await tx.auditLog.create({
        data: {
          actorUserId: user.id,
          action:
            invitation.role === "OPERATOR_ADMIN"
              ? "OPERATOR_ADMIN_INVITATION_ACCEPTED"
              : invitation.role === "TRIP_STAFF"
                ? "TRIP_STAFF_INVITATION_ACCEPTED"
                : "DRIVER_INVITATION_ACCEPTED",
          entityType: "StaffInvitation",
          entityId: invitation.id,
          metadata: {
            email: invitation.email,
            role: invitation.role,
            operatorId: invitationOperatorId,
            userId: user.id,
            existingUser: Boolean(existingUser)
          }
        }
      });

      return {
        success: true,
        message: existingUser
          ? "Invitation accepted. Your existing account is now linked to this operator."
          : "Invitation accepted. You can now login.",
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          role: user.role,
          operatorId: invitationOperatorId,
          isActive: user.isActive,
          mustChangePassword: user.mustChangePassword
        }
      };
    });
  }
}
