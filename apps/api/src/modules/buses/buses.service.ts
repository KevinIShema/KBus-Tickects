import { Injectable, NotFoundException } from "@nestjs/common";
import { assertOperatorAccess } from "../../common/security/assert-operator-access";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBusDto } from "./dto/create-bus.dto";
import { UpdateBusDto } from "./dto/update-bus.dto";
import { assertOperatorApproved } from "../../common/business-rules/assert-operator-approved";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class BusesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async create(dto: CreateBusDto, user: AuthUserPayload) {
    assertOperatorAccess(user, dto.operatorId);

    const operator = await this.prisma.operator.findUnique({
      where: { id: dto.operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }
    assertOperatorApproved(operator);

    const bus = await this.prisma.bus.create({
      data: {
        operatorId: dto.operatorId,
        plateNumber: dto.plateNumber,
        capacity: dto.capacity,
        busType: dto.busType,
        amenities: dto.amenities ?? []
      }
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "BUS_CREATED",
      entityType: "Bus",
      entityId: bus.id,
      metadata: {
        operatorId: bus.operatorId,
        plateNumber: bus.plateNumber,
        capacity: bus.capacity
      }
    });

    return bus;
  }

  findAll(user: AuthUserPayload) {
    return this.prisma.bus.findMany({
      where:
        user.role === "OPERATOR_ADMIN"
          ? {
              operatorId: user.operatorId ?? "__NO_OPERATOR__"
            }
          : undefined,
      include: {
        operator: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findOne(id: string, user: AuthUserPayload) {
    const bus = await this.prisma.bus.findUnique({
      where: { id },
      include: {
        operator: true
      }
    });

    if (!bus) {
      throw new NotFoundException("Bus not found");
    }

    assertOperatorAccess(user, bus.operatorId);

    return bus;
  }

  async update(id: string, dto: UpdateBusDto, user: AuthUserPayload) {
    await this.findOne(id, user);

    return this.prisma.bus.update({
      where: { id },
      data: dto
    });
  }
}
