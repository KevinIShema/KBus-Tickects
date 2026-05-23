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
    if (
      (dto.role === "OPERATOR_ADMIN" || dto.role === "DRIVER") &&
      !dto.operatorId
    ) {
      throw new BadRequestException("operatorId is required for operator users and drivers");
    }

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
        isActive: true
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
}
