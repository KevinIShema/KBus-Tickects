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
    const operatorRoles = ["OPERATOR_ADMIN", "DRIVER", "TRIP_STAFF"];

    // 1. Strict Validation for Operator Roles
    if (operatorRoles.includes(dto.role) && !dto.operatorId) {
      throw new BadRequestException("operatorId is required for operator users and drivers");
    }

    // 2. Validate the Operator exists if an ID is provided
    if (dto.operatorId) {
      const operator = await this.prisma.operator.findUnique({
        where: { id: dto.operatorId }
      });

      if (!operator) {
        throw new NotFoundException("Operator not found");
      }
    }

    // 3. Unique checks
    const existingPhone = await this.prisma.user.findUnique({
      where: { phoneNumber: dto.phoneNumber }
    });

    if (existingPhone) {
      throw new BadRequestException("Phone number already registered");
    }

    const existingEmail = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });

    if (existingEmail) {
      throw new BadRequestException("Email already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    // 4. Run inside a transaction to ensure atomic execution
    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          fullName: dto.fullName,
          phoneNumber: dto.phoneNumber,
          email: dto.email,
          passwordHash,
          role: dto.role,
          operatorId: dto.operatorId, // Stores matching ID on the User table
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

      // 🚀 CRITICAL RULE: Global PLATFORM_ADMIN is skipped. 
      // Only insert matching rows for specific operator staff types.
      if (operatorRoles.includes(dto.role) && dto.operatorId) {
        await tx.operatorStaff.create({
          data: {
            userId: newUser.id,
            operatorId: dto.operatorId, // Matches the exact Operator ID used across invitations
            role: dto.role,
            isActive: true
          }
        });
      }

      return newUser;
    });

    // 5. Log the audit tracking data safely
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
