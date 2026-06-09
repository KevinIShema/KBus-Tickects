import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { AdminCreateUserDto } from "./dto/admin-create-user.dto";
import { UpdateUserStatusDto } from "./dto/update-user-status.dto";

@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        email: true,
        role: true,
        operatorId: true,
        isActive: true,
        createdAt: true,
        operator: {
          select: {
            id: true,
            tradingName: true,
            legalName: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async create(dto: AdminCreateUserDto, actor: AuthUserPayload) {

    //   REPLACE WITH THIS
    const operatorRoles = ["OPERATOR_ADMIN", "DRIVER", "TRIP_STAFF"];

    if (operatorRoles.includes(dto.role) && !dto.operatorId) {
      throw new BadRequestException("operatorId is required for operator users and drivers");
    }

    // if (
    //   dto.role === "OPERATOR_ADMIN" || dto.role === "DRIVER" || dto.role === "TRIP_STAFF" &&
    //   !dto.operatorId
    // ) {
    //   throw new BadRequestException("operatorId is required for operator users and drivers");
    // }

    if (dto.operatorId) {
      const operator = await this.prisma.operator.findUnique({
        where: {
          id: dto.operatorId
        }
      });

      if (!operator) {
        throw new NotFoundException("Operator not found");
      }
    }

    const existingPhone = await this.prisma.user.findUnique({
      where: {
        phoneNumber: dto.phoneNumber
      }
    });

    if (existingPhone) {
      throw new BadRequestException("Phone number already registered");
    }

    const existingEmail = await this.prisma.user.findUnique({
      where: {
        email: dto.email
      }
    });

    if (existingEmail) {
      throw new BadRequestException("Email already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        passwordHash,
        role: dto.role,
        operatorId: dto.operatorId,
        isActive: true,
        mustChangePassword: true
      },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        email: true,
        role: true,
        operatorId: true,
        isActive: true,
        createdAt: true,
        mustChangePassword: true,
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action: "ADMIN_USER_CREATED",
      entityType: "User",
      entityId: user.id,
      metadata: {
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        operatorId: user.operatorId
      }
    });

    return user;
  }



  async updateStatus(
    id: string,
    dto: UpdateUserStatusDto,
    actor: AuthUserPayload
  ) {
    const existing = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        operatorId: true,
        isActive: true
      }
    });

    if (!existing) {
      throw new NotFoundException("User not found");
    }

    if (existing.id === actor.sub && dto.isActive === false) {
      throw new BadRequestException("You cannot disable your own account");
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        isActive: dto.isActive
      },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        email: true,
        role: true,
        operatorId: true,
        isActive: true,
        createdAt: true
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action: dto.isActive ? "USER_ENABLED" : "USER_DISABLED",
      entityType: "User",
      entityId: id,
      metadata: {
        fullName: existing.fullName,
        email: existing.email,
        role: existing.role,
        oldIsActive: existing.isActive,
        newIsActive: updated.isActive,
        operatorId: existing.operatorId
      }
    });

    return updated;
  }
}
