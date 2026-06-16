import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOperatorDriverDto } from "./dto/create-operator-driver.dto";

@Injectable()
export class OperatorDriversService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  private assertOperatorUser(user: AuthUserPayload) {
    if (user.role !== "OPERATOR_ADMIN") {
      throw new BadRequestException("Only operator admins can manage drivers");
    }

    if (!user.operatorId) {
      throw new BadRequestException("Operator admin is not linked to an operator");
    }
  }

  // async findMine(user: AuthUserPayload) {
  //   this.assertOperatorUser(user);
  

  //   const memberships = await this.prisma.operatorStaff.findMany({
  //     where: {
  //       operatorId: user.operatorId!,
  //       role: {
  //         in: [
  //           "DRIVER",
  //           "TRIP_STAFF",
  //           "OPERATOR_ADMIN"
  //         ]
  //       }
  //     },
  //     include: {
  //       user: {
  //         select: {
  //           id: true,
  //           fullName: true,
  //           phoneNumber: true,
  //           email: true,
  //           role: true,
  //           operatorId: true,
  //           isActive: true,
  //           mustChangePassword: true,
  //           createdAt: true
  //         }
  //       }
  //     },
  //     orderBy: {
  //       createdAt: "desc"
  //     }
  //   });

  //   return memberships.map((membership) => ({
  //     id: membership.user.id,
  //     membershipId: membership.id,
  //     fullName: membership.user.fullName,
  //     phoneNumber: membership.user.phoneNumber,
  //     email: membership.user.email,
  //     role: membership.role,
  //     operatorId: membership.operatorId,
  //     isActive: membership.isActive && membership.user.isActive,
  //     userIsActive: membership.user.isActive,
  //     membershipIsActive: membership.isActive,
  //     mustChangePassword: membership.user.mustChangePassword,
  //     createdAt: membership.createdAt
  //   }));
  // }


  async findMine(user: AuthUserPayload) {
    this.assertOperatorUser(user);

    console.log("========== OPERATOR STAFF DEBUG ==========");
    console.log("Operator ID:", user.operatorId);

    const memberships = await this.prisma.operatorStaff.findMany({
      where: {
        operatorId: user.operatorId!,
        role: {
          in: [
            "DRIVER",
            "TRIP_STAFF",
            "OPERATOR_ADMIN"
          ]
        }
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
            email: true,
            role: true,
            operatorId: true,
            isActive: true,
            mustChangePassword: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    console.log(
      "Memberships found:",
      memberships.map((m) => ({
        membershipId: m.id,
        role: m.role,
        operatorId: m.operatorId,
        email: m.user.email
      }))
    );

    return memberships.map((membership) => ({
      id: membership.user.id,
      membershipId: membership.id,
      fullName: membership.user.fullName,
      phoneNumber: membership.user.phoneNumber,
      email: membership.user.email,
      role: membership.role,
      operatorId: membership.operatorId,
      isActive: membership.isActive && membership.user.isActive,
      userIsActive: membership.user.isActive,
      membershipIsActive: membership.isActive,
      mustChangePassword: membership.user.mustChangePassword,
      createdAt: membership.createdAt
    }));
  }

  async create(dto: CreateOperatorDriverDto, actor: AuthUserPayload) {
    this.assertOperatorUser(actor);

    throw new BadRequestException(
      "Direct driver creation is disabled. Use driver invitations instead."
    );
  }

  async updateStatus(
    driverId: string,
    isActive: boolean,
    actor: AuthUserPayload
  ) {
    this.assertOperatorUser(actor);

    const membership = await this.prisma.operatorStaff.findFirst({
      where: {
        userId: driverId,
        operatorId: actor.operatorId!,
        role: {
          in: [
            "DRIVER",
            "TRIP_STAFF",
            "OPERATOR_ADMIN"
          ]
        }
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true
          }
        }
      }
    });

    if (!membership) {
      throw new NotFoundException("Staff membership not found for this operator");
    }

    const updated = await this.prisma.operatorStaff.update({
      where: {
        id: membership.id
      },
      data: {
        isActive
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
            email: true,
            role: true,
            operatorId: true,
            isActive: true,
            mustChangePassword: true,
            createdAt: true
          }
        }
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action: isActive ? "OPERATOR_DRIVER_MEMBERSHIP_ENABLED" : "OPERATOR_DRIVER_MEMBERSHIP_DISABLED",
      entityType: "OperatorStaff",
      entityId: membership.id,
      metadata: {
        userId: membership.userId,
        fullName: membership.user.fullName,
        email: membership.user.email,
        operatorId: membership.operatorId,
        oldIsActive: membership.isActive,
        newIsActive: updated.isActive
      }
    });

    return {
      id: updated.user.id,
      membershipId: updated.id,
      fullName: updated.user.fullName,
      phoneNumber: updated.user.phoneNumber,
      email: updated.user.email,
      role: updated.role,
      operatorId: updated.operatorId,
      isActive: updated.isActive && updated.user.isActive,
      userIsActive: updated.user.isActive,
      membershipIsActive: updated.isActive,
      mustChangePassword: updated.user.mustChangePassword,
      createdAt: updated.createdAt
    };
  }
}
