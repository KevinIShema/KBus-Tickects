import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { assertOperatorAccess } from "../../common/security/assert-operator-access";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTripDto } from "./dto/create-trip.dto";
import { UpdateTripDto } from "./dto/update-trip.dto";
import { assertOperatorApproved } from "../../common/business-rules/assert-operator-approved";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class TripsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async create(dto: CreateTripDto, user: AuthUserPayload) {
    assertOperatorAccess(user, dto.operatorId);

    const operator = await this.prisma.operator.findUnique({
      where: { id: dto.operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }
    assertOperatorApproved(operator);

    const route = await this.prisma.route.findUnique({
      where: { id: dto.routeId }
    });

    if (!route) {
      throw new NotFoundException("Route not found");
    }

    if (route.operatorId !== dto.operatorId) {
      throw new BadRequestException("Route does not belong to this operator");
    }

    const bus = await this.prisma.bus.findUnique({
      where: { id: dto.busId }
    });

    if (!bus) {
      throw new NotFoundException("Bus not found");
    }

    if (bus.operatorId !== dto.operatorId) {
      throw new BadRequestException("Bus does not belong to this operator");
    }

    const departureTime = new Date(dto.departureTime);
    const bookingClosesAt = new Date(dto.bookingClosesAt);

    if (bookingClosesAt >= departureTime) {
      throw new BadRequestException("Booking close time must be before departure time");
    }

    const createdTrip = await this.prisma.trip.create({
      data: {
        operatorId: dto.operatorId,
        routeId: dto.routeId,
        busId: dto.busId,
        departureTime,
        bookingClosesAt,
        priceRwf: dto.priceRwf,
        capacity: bus.capacity,
        status: "OPEN"
      },
      include: {
        operator: true,
        route: true,
        bus: true
      }
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "TRIP_CREATED",
      entityType: "Trip",
      entityId: createdTrip.id,
      metadata: {
        operatorId: createdTrip.operatorId,
        routeId: createdTrip.routeId,
        busId: createdTrip.busId,
        departureTime: createdTrip.departureTime,
        priceRwf: createdTrip.priceRwf,
        capacity: createdTrip.capacity
      }
    });

    return createdTrip;
  }

  findAll(user: AuthUserPayload) {
    return this.prisma.trip.findMany({
      where:
        user.role === "OPERATOR_ADMIN"
          ? {
              operatorId: user.operatorId ?? "__NO_OPERATOR__"
            }
          : undefined,
      include: {
        operator: true,
        route: true,
        bus: true
      },
      orderBy: {
        departureTime: "asc"
      }
    });
  }

  async findOne(id: string, user: AuthUserPayload) {
    const trip = await this.prisma.trip.findUnique({
      where: { id },
      include: {
        operator: true,
        route: true,
        bus: true
      }
    });

    if (!trip) {
      throw new NotFoundException("Trip not found");
    }

    assertOperatorAccess(user, trip.operatorId);

    return trip;
  }

  async update(id: string, dto: UpdateTripDto, user: AuthUserPayload) {
    const existingTrip = await this.findOne(id, user);

    const updateData: Record<string, unknown> = {};

    if (dto.routeId) {
      const route = await this.prisma.route.findUnique({
        where: { id: dto.routeId }
      });

      if (!route) {
        throw new NotFoundException("Route not found");
      }

      if (route.operatorId !== existingTrip.operatorId) {
        throw new BadRequestException("Route does not belong to this operator");
      }

      updateData.routeId = dto.routeId;
    }

    if (dto.busId) {
      const bus = await this.prisma.bus.findUnique({
        where: { id: dto.busId }
      });

      if (!bus) {
        throw new NotFoundException("Bus not found");
      }

      if (bus.operatorId !== existingTrip.operatorId) {
        throw new BadRequestException("Bus does not belong to this operator");
      }

      updateData.busId = dto.busId;
      updateData.capacity = bus.capacity;
    }

    if (dto.departureTime) {
      updateData.departureTime = new Date(dto.departureTime);
    }

    if (dto.bookingClosesAt) {
      updateData.bookingClosesAt = new Date(dto.bookingClosesAt);
    }

    if (dto.priceRwf) {
      updateData.priceRwf = dto.priceRwf;
    }

    if (dto.status) {
      updateData.status = dto.status;
    }

    return this.prisma.trip.update({
      where: { id },
      data: updateData,
      include: {
        operator: true,
        route: true,
        bus: true
      }
    });
  }
}
