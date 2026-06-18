import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOperatorDto } from "./dto/create-operator.dto";
import { UpdateOperatorStatusDto } from "./dto/update-operator-status.dto";
import { UpdateOperatorDto } from "./dto/update-operator.dto";


@Injectable()
export class OperatorsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async create(dto: CreateOperatorDto, actor?: AuthUserPayload) {
    const operator = await this.prisma.operator.create({
      data: dto
    });

    await this.audit.log({
      actorUserId: actor?.sub,
      action: "OPERATOR_CREATED",
      entityType: "Operator",
      entityId: operator.id,
      metadata: {
        legalName: operator.legalName,
        tradingName: operator.tradingName,
        tin: operator.tin,
        status: operator.status
      }
    });

    return operator;
  }

  async findMyFiscalDocuments(user: AuthUserPayload) {
    if (!user) {
      throw new ForbiddenException("Missing authenticated user");
    }

    if (user.role !== "OPERATOR_ADMIN" && user.role !== "TRIP_STAFF") {
      throw new ForbiddenException("Only operator users can view fiscal documents");
    }

    if (!user.operatorId) {
      throw new ForbiddenException("User is not linked to an operator");
    }

    return this.prisma.fiscalDocument.findMany({
      where: {
        operatorId: user.operatorId
      },
      include: {
        booking: {
          select: {
            id: true,
            bookingRef: true,
            bookingNumber: true,
            passengerName: true,
            phoneNumber: true,
            totalAmountRwf: true,
            status: true,
            createdAt: true,
            trip: {
              select: {
                id: true,
                departureTime: true,
                route: {
                  select: {
                    origin: true,
                    destination: true,
                    boardingPoint: true,
                    dropoffPoint: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 200
    });
  }

  findAll() {
    return this.prisma.operator.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findMine(user: AuthUserPayload) {
    if (!user.operatorId) {
      throw new NotFoundException("Operator account is not linked to an operator");
    }

    const operator = await this.prisma.operator.findUnique({
      where: {
        id: user.operatorId
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    return operator;
  }

  async findOne(id: string) {
    const operator = await this.prisma.operator.findUnique({
      where: {
        id
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    return operator;
  }

  async updateStatus(
    id: string,
    dto: UpdateOperatorStatusDto,
    actor: AuthUserPayload
  ) {
    const existing = await this.findOne(id);

    const updated = await this.prisma.operator.update({
      where: {
        id
      },
      data: {
        status: dto.status
      }
    });

    await this.audit.log({
      actorUserId: actor.sub,
      action: "OPERATOR_STATUS_UPDATED",
      entityType: "Operator",
      entityId: id,
      metadata: {
        oldStatus: existing.status,
        newStatus: updated.status,
        tradingName: updated.tradingName
      }
    });

    return updated;
  }


  async update(
    id: string,
    dto: UpdateOperatorDto,
    user: AuthUserPayload
  ) {
    const operator = await this.prisma.operator.findUnique({
      where: { id }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    const updated = await this.prisma.operator.update({
      where: { id },
      data: {
        legalName: dto.legalName,
        tradingName: dto.tradingName,
        tin: dto.tin,
        ruraLicenseNo: dto.ruraLicenseNo,
        phoneNumber: dto.phoneNumber,
        email: dto.email
      }
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "OPERATOR_UPDATED",
      entityType: "Operator",
      entityId: id,
      metadata: {
        tradingName: updated.tradingName
      }
    });

    return updated;
  }



}
