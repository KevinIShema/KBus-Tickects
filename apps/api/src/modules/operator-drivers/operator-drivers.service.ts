import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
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

  findMine(user: AuthUserPayload) {
    this.assertOperatorUser(user);

    return this.prisma.user.findMany({
      where: {
        operatorId: user.operatorId,
        role: "DRIVER"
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
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async create(dto: CreateOperatorDriverDto, actor: AuthUserPayload) {
    this.assertOperatorUser(actor);

    const operator = await this.prisma.operator.findUnique({
      where: {
        id: actor.operatorId!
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

    const driver = await this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        passwordHash,
        role: "DRIVER",
        operatorId: actor.operatorId,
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
        createdAt: true
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action: "OPERATOR_DRIVER_CREATED",
      entityType: "User",
      entityId: driver.id,
      metadata: {
        fullName: driver.fullName,
        email: driver.email,
        operatorId: driver.operatorId
      }
    });

    return driver;
  }

  async updateStatus(
    driverId: string,
    isActive: boolean,
    actor: AuthUserPayload
  ) {
    this.assertOperatorUser(actor);

    const driver = await this.prisma.user.findFirst({
      where: {
        id: driverId,
        operatorId: actor.operatorId,
        role: "DRIVER"
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        operatorId: true,
        isActive: true
      }
    });

    if (!driver) {
      throw new NotFoundException("Driver not found for this operator");
    }

    const updated = await this.prisma.user.update({
      where: {
        id: driverId
      },
      data: {
        isActive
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
      action: isActive ? "OPERATOR_DRIVER_ENABLED" : "OPERATOR_DRIVER_DISABLED",
      entityType: "User",
      entityId: driverId,
      metadata: {
        fullName: driver.fullName,
        email: driver.email,
        operatorId: driver.operatorId,
        oldIsActive: driver.isActive,
        newIsActive: updated.isActive
      }
    });

    return updated;
  }
}
