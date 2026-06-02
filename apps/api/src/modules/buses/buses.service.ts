import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";

import { TripStatus } from "@prisma/client";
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
        createdByUserId: user.sub,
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
          : user.role === "TRIP_STAFF"
            ? {
                operatorId: user.operatorId ?? "__NO_OPERATOR__",
                createdByUserId: user.sub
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
    const existingBus = await this.prisma.bus.findUnique({
      where: { id },
      include: {
        trips: true
      }
    });

    if (!existingBus) {
      throw new NotFoundException("Bus not found");
    }

    assertOperatorAccess(user, existingBus.operatorId);

    const updateData: {
      plateNumber?: string;
      capacity?: number;
      busType?: string;
      amenities?: string[];
    } = {};

    if (dto.plateNumber !== undefined) {
      const plateNumber = dto.plateNumber.trim();

      if (!plateNumber) {
        throw new BadRequestException("Plate number is required.");
      }

      const duplicateBus = await this.prisma.bus.findFirst({
        where: {
          operatorId: existingBus.operatorId,
          plateNumber,
          id: {
            not: id
          }
        }
      });

      if (duplicateBus) {
        throw new BadRequestException("Another bus already uses this plate number.");
      }

      updateData.plateNumber = plateNumber;
    }

    if (dto.busType !== undefined) {
      const busType = dto.busType.trim();

      if (!busType) {
        throw new BadRequestException("Bus type is required.");
      }

      updateData.busType = busType;
    }

    if (dto.amenities !== undefined) {
      updateData.amenities = dto.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }

    if (dto.capacity !== undefined) {
      if (dto.capacity <= 0) {
        throw new BadRequestException("Bus capacity must be greater than zero.");
      }

      const protectedTripStatuses: TripStatus[] = [
        TripStatus.DRAFT,
        TripStatus.PUBLISHED,
        TripStatus.OPEN,
        TripStatus.FULL,
        TripStatus.CLOSED
      ];

      const protectedTrips = existingBus.trips.filter((trip) =>
        protectedTripStatuses.includes(trip.status)
      );

      const highestRequiredCapacity = Math.max(
        0,
        ...protectedTrips.map((trip) =>
          Math.max(trip.capacity, trip.confirmedCount + trip.reservedCount)
        )
      );

      if (dto.capacity < highestRequiredCapacity) {
        throw new BadRequestException(
          `Bus capacity cannot be less than ${highestRequiredCapacity}, because existing trips already depend on that capacity.`
        );
      }

      updateData.capacity = dto.capacity;
    }

    const updatedBus = await this.prisma.bus.update({
      where: { id },
      data: updateData
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "BUS_UPDATED",
      entityType: "Bus",
      entityId: updatedBus.id,
      metadata: {
        operatorId: updatedBus.operatorId,
        updatedFields: updateData
      }
    });

    return updatedBus;
  }


  async deactivate(id: string, user: AuthUserPayload) {
    const bus = await this.prisma.bus.findUnique({
      where: { id },
      include: {
        trips: true
      }
    });

    if (!bus) {
      throw new NotFoundException("Bus not found");
    }

    assertOperatorAccess(user, bus.operatorId);

    const activeTripStatuses: TripStatus[] = [TripStatus.OPEN, TripStatus.FULL];

    const hasActiveTrips = bus.trips.some((trip) =>
      activeTripStatuses.includes(trip.status)
    );

    if (hasActiveTrips) {
      throw new BadRequestException(
        "This bus has active trips. Change the bus on those trips or close/cancel them before deleting the bus."
      );
    }

    const updatedBus = await this.prisma.bus.update({
      where: { id },
      data: {
        isActive: false
      }
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "BUS_DEACTIVATED",
      entityType: "Bus",
      entityId: updatedBus.id,
      metadata: {
        operatorId: updatedBus.operatorId,
        plateNumber: updatedBus.plateNumber,
        capacity: updatedBus.capacity,
        busType: updatedBus.busType
      }
    });

    return updatedBus;
  }
}
