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
      process.env.KBUS_APP_URL || "http://localhost:3002";

    return `${appUrl}/accept-invite?token=${token}`;
  }

  async createDriverInvitation(
    dto: CreateDriverInvitationDto,
    actor: AuthUserPayload
  ) {
    if (actor.role !== "OPERATOR_ADMIN") {
      throw new ForbiddenException("Only operator admins can invite drivers");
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
      throw new BadRequestException("A user with this email already exists");
    }

    const existingPendingInvite = await this.prisma.staffInvitation.findFirst({
      where: {
        email: dto.email,
        operatorId: actor.operatorId,
        role: "DRIVER",
        status: "PENDING",
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (existingPendingInvite) {
      throw new BadRequestException("A pending invitation already exists for this email");
    }

    const rawToken = this.createInviteToken();
    const tokenHash = this.hashToken(rawToken);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invitation = await this.prisma.staffInvitation.create({
      data: {
        email: dto.email,
        phoneNumber: dto.phoneNumber,
        fullName: dto.fullName,
        role: "DRIVER",
        operatorId: actor.operatorId,
        tokenHash,
        status: "PENDING",
        expiresAt,
        invitedByUserId: actor.sub
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action: "DRIVER_INVITATION_CREATED",
      entityType: "StaffInvitation",
      entityId: invitation.id,
      metadata: {
        email: invitation.email,
        fullName: invitation.fullName,
        operatorId: invitation.operatorId,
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
      message: "Invitation created. Email sending will be connected later."
    };
  }

  async findMyDriverInvitations(actor: AuthUserPayload) {
    if (actor.role !== "OPERATOR_ADMIN" || !actor.operatorId) {
      throw new ForbiddenException("Only operator admins can view driver invitations");
    }

    return this.prisma.staffInvitation.findMany({
      where: {
        operatorId: actor.operatorId,
        role: "DRIVER"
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
      throw new ForbiddenException("Only operator admins can revoke driver invitations");
    }

    const invitation = await this.prisma.staffInvitation.findFirst({
      where: {
        id: invitationId,
        operatorId: actor.operatorId,
        role: "DRIVER"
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
      action: "DRIVER_INVITATION_REVOKED",
      entityType: "StaffInvitation",
      entityId: invitation.id,
      metadata: {
        email: invitation.email,
        operatorId: invitation.operatorId
      }
    });

    return updated;
  }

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

    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: invitation.email
      }
    });

    if (existingUser) {
      throw new BadRequestException("A user with this email already exists");
    }

    if (invitation.phoneNumber) {
      const existingPhone = await this.prisma.user.findUnique({
        where: {
          phoneNumber: invitation.phoneNumber
        }
      });

      if (existingPhone) {
        throw new BadRequestException("A user with this phone number already exists");
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: invitation.fullName,
          email: invitation.email,
          phoneNumber: invitation.phoneNumber || invitation.email,
          passwordHash,
          role: invitation.role,
          operatorId: invitation.operatorId,
          isActive: true,
          mustChangePassword: false
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phoneNumber: true,
          role: true,
          operatorId: true,
          isActive: true,
          mustChangePassword: true,
          createdAt: true
        }
      });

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
          action: "STAFF_INVITATION_ACCEPTED",
          entityType: "StaffInvitation",
          entityId: invitation.id,
          metadata: {
            email: invitation.email,
            role: invitation.role,
            operatorId: invitation.operatorId,
            createdUserId: user.id
          }
        }
      });

      return {
        success: true,
        message: "Invitation accepted. You can now login.",
        user
      };
    });
  }
}
