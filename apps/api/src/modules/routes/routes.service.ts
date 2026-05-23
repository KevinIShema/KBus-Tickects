import { Injectable, NotFoundException } from "@nestjs/common";
import { assertOperatorAccess } from "../../common/security/assert-operator-access";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { CreateRouteDto } from "./dto/create-route.dto";
import { UpdateRouteDto } from "./dto/update-route.dto";
import { assertOperatorApproved } from "../../common/business-rules/assert-operator-approved";
import { AuditService } from "../audit/audit.service";
@Injectable()
export class RoutesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async create(dto: CreateRouteDto, user: AuthUserPayload) {
    assertOperatorAccess(user, dto.operatorId);

    const operator = await this.prisma.operator.findUnique({
      where: { id: dto.operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }
    assertOperatorApproved(operator);

    const route = await this.prisma.route.create({
      data: {
        operatorId: dto.operatorId,
        origin: dto.origin,
        destination: dto.destination,
        boardingPoint: dto.boardingPoint,
        dropoffPoint: dto.dropoffPoint,
        estimatedMinutes: dto.estimatedMinutes,
        basePriceRwf: dto.basePriceRwf
      }
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "ROUTE_CREATED",
      entityType: "Route",
      entityId: route.id,
      metadata: {
        operatorId: route.operatorId,
        origin: route.origin,
        destination: route.destination,
        boardingPoint: route.boardingPoint,
        dropoffPoint: route.dropoffPoint,
        basePriceRwf: route.basePriceRwf
      }
    });

    return route;
  }

  findAll(user: AuthUserPayload) {
    return this.prisma.route.findMany({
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
    const route = await this.prisma.route.findUnique({
      where: { id },
      include: {
        operator: true
      }
    });

    if (!route) {
      throw new NotFoundException("Route not found");
    }

    assertOperatorAccess(user, route.operatorId);

    return route;
  }

  async update(id: string, dto: UpdateRouteDto, user: AuthUserPayload) {
    await this.findOne(id, user);

    return this.prisma.route.update({
      where: { id },
      data: dto
    });
  }
}
