import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { TripStatus } from "@prisma/client";
import { assertOperatorApproved } from "../../common/business-rules/assert-operator-approved";
import { assertOperatorAccess } from "../../common/security/assert-operator-access";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTripDto } from "./dto/create-trip.dto";
import { UpdateTripDto } from "./dto/update-trip.dto";

@Injectable()
export class TripsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async create(dto: CreateTripDto, user: AuthUserPayload) {
    assertOperatorAccess(user, dto.operatorId);

    const operator = await this.prisma.operator.findUnique({
      where: {
        id: dto.operatorId
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    assertOperatorApproved(operator);

    const route = await this.prisma.route.findUnique({
      where: {
        id: dto.routeId
      }
    });

    if (!route) {
      throw new NotFoundException("Route not found");
    }

    if (route.operatorId !== dto.operatorId) {
      throw new BadRequestException("Route does not belong to this operator.");
    }

    const bus = await this.prisma.bus.findUnique({
      where: {
        id: dto.busId
      }
    });

    if (!bus) {
      throw new NotFoundException("Bus not found");
    }

    if (bus.operatorId !== dto.operatorId) {
      throw new BadRequestException("Bus does not belong to this operator.");
    }

    const platformSeatCapacity = dto.capacity ?? bus.capacity;

    if (!Number.isFinite(platformSeatCapacity) || platformSeatCapacity <= 0) {
      throw new BadRequestException("Platform seats must be greater than zero.");
    }

    if (platformSeatCapacity > bus.capacity) {
      throw new BadRequestException(
        "Platform seats cannot be greater than the physical bus capacity."
      );
    }

    const departureTime = new Date(dto.departureTime);
    const bookingClosesAt = new Date(dto.bookingClosesAt);

    if (Number.isNaN(departureTime.getTime())) {
      throw new BadRequestException("Invalid departure time.");
    }

    if (Number.isNaN(bookingClosesAt.getTime())) {
      throw new BadRequestException("Invalid booking close time.");
    }

    if (departureTime <= new Date()) {
      throw new BadRequestException("Departure time must be in the future.");
    }

    if (bookingClosesAt >= departureTime) {
      throw new BadRequestException(
        "Booking close time must be before departure time."
      );
    }
    const tripPriceRwf = dto.priceRwf ?? route.basePriceRwf;

    const paymentAccount =
      await this.prisma.operatorPaymentAccount.findFirst({
        where: {
          operatorId: dto.operatorId,
          isActive: true,
          isVerified: true,
          isDefault: true
        }
      });

    if (!paymentAccount) {
      throw new BadRequestException(
        "This operator does not have a current payment receiving account set."
      );
    }

    const createdTrip = await this.prisma.trip.create({
      data: {
        operatorId: dto.operatorId,
        routeId: dto.routeId,
        busId: dto.busId,
        createdByUserId: user.sub,
        departureTime,
        bookingClosesAt,
        priceRwf: tripPriceRwf,
        capacity: platformSeatCapacity,
        status: TripStatus.OPEN
      },
      include: this.tripInclude
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "TRIP_CREATED",
      entityType: "Trip",
      entityId: createdTrip.id,
    metadata: this.toAuditMetadata({
      operatorId: createdTrip.operatorId,
      routeId: createdTrip.routeId,
      busId: createdTrip.busId,
      departureTime: createdTrip.departureTime,
      bookingClosesAt: createdTrip.bookingClosesAt,
      priceRwf: createdTrip.priceRwf,
      platformSeatCapacity: createdTrip.capacity,
      physicalBusCapacity: bus.capacity,
      paymentReceivingAccountId: paymentAccount.id,
      paymentProvider: paymentAccount.provider,
      paymentAccountType: paymentAccount.accountType
    })
    });

    return createdTrip;
  }

  findAll(user: AuthUserPayload) {
    const operatorScopedWhere =
      user.role === "OPERATOR_ADMIN"
        ? {
            operatorId: user.operatorId ?? "__NO_OPERATOR__"
          }
        : user.role === "TRIP_STAFF"
          ? {
              operatorId: user.operatorId ?? "__NO_OPERATOR__",
              createdByUserId: user.sub
            }
          : undefined;

    return this.prisma.trip.findMany({
      where: operatorScopedWhere,
      include: this.tripInclude,
      orderBy: {
        departureTime: "asc"
      }
    });
  }

  async findOne(id: string, user: AuthUserPayload) {
    const trip = await this.prisma.trip.findUnique({
      where: {
        id
      },
      include: this.tripInclude
    });

    if (!trip) {
      throw new NotFoundException("Trip not found");
    }

    assertOperatorAccess(user, trip.operatorId);
    this.assertTripStaffOwnsTrip(user, trip);

    return trip;
  }

  async update(id: string, dto: UpdateTripDto, user: AuthUserPayload) {
    const existingTrip = await this.findOne(id, user);

    if (
      existingTrip.status === TripStatus.CANCELLED ||
      existingTrip.status === TripStatus.DEPARTED
    ) {
      throw new BadRequestException("This trip can no longer be edited.");
    }

    const hasSoldOrHeldSeats =
      existingTrip.confirmedCount > 0 || existingTrip.reservedCount > 0;

    const updateData: {
      routeId?: string;
      busId?: string;
      departureTime?: Date;
      bookingClosesAt?: Date;
      priceRwf?: number;
      capacity?: number;
      status?: TripStatus;
    } = {};

    if (dto.routeId) {
      if (hasSoldOrHeldSeats) {
        throw new BadRequestException(
          "Route cannot be changed after seats have been sold or held."
        );
      }

      const route = await this.prisma.route.findUnique({
        where: {
          id: dto.routeId
        }
      });

      if (!route) {
        throw new NotFoundException("Route not found");
      }

      if (route.operatorId !== existingTrip.operatorId) {
        throw new BadRequestException("Route does not belong to this operator.");
      }

      updateData.routeId = dto.routeId;
    }

    if (dto.busId) {
      const bus = await this.prisma.bus.findUnique({
        where: {
          id: dto.busId
        }
      });

      if (!bus) {
        throw new NotFoundException("Bus not found");
      }

      if (bus.operatorId !== existingTrip.operatorId) {
        throw new BadRequestException("Bus does not belong to this operator.");
      }

      if (bus.capacity < existingTrip.confirmedCount + existingTrip.reservedCount) {
        throw new BadRequestException(
          "Selected bus does not have enough capacity for existing bookings."
        );
      }

      updateData.busId = dto.busId;

      if (dto.capacity === undefined) {
        updateData.capacity = Math.min(existingTrip.capacity, bus.capacity);
      }
    }

    if (dto.capacity !== undefined) {
      const busId = dto.busId || existingTrip.busId;

      const bus = await this.prisma.bus.findUnique({
        where: {
          id: busId
        }
      });

      if (!bus) {
        throw new NotFoundException("Bus not found");
      }

      if (bus.operatorId !== existingTrip.operatorId) {
        throw new BadRequestException("Bus does not belong to this operator.");
      }

      if (dto.capacity <= 0) {
        throw new BadRequestException("Platform seats must be greater than zero.");
      }

      if (dto.capacity > bus.capacity) {
        throw new BadRequestException(
          "Platform seats cannot be greater than the physical bus capacity."
        );
      }

      if (dto.capacity < existingTrip.confirmedCount + existingTrip.reservedCount) {
        throw new BadRequestException(
          "Platform seats cannot be less than already sold or held seats."
        );
      }

      updateData.capacity = dto.capacity;
    }

    if (dto.departureTime) {
      if (hasSoldOrHeldSeats) {
        throw new BadRequestException(
          "Departure time cannot be changed after seats have been sold or held."
        );
      }

      const departureTime = new Date(dto.departureTime);

      if (Number.isNaN(departureTime.getTime())) {
        throw new BadRequestException("Invalid departure time.");
      }

      if (departureTime <= new Date()) {
        throw new BadRequestException("Departure time must be in the future.");
      }

      updateData.departureTime = departureTime;
    }

    if (dto.bookingClosesAt) {
      const bookingClosesAt = new Date(dto.bookingClosesAt);

      if (Number.isNaN(bookingClosesAt.getTime())) {
        throw new BadRequestException("Invalid booking close time.");
      }

      const finalDepartureTime =
        updateData.departureTime instanceof Date
          ? updateData.departureTime
          : existingTrip.departureTime;

      if (bookingClosesAt >= finalDepartureTime) {
        throw new BadRequestException(
          "Booking close time must be before departure time."
        );
      }

      updateData.bookingClosesAt = bookingClosesAt;
    }

    if (dto.priceRwf !== undefined) {
      if (hasSoldOrHeldSeats) {
        throw new BadRequestException(
          "Price cannot be changed after seats have been sold or held."
        );
      }

      if (dto.priceRwf <= 0) {
        throw new BadRequestException("Price must be greater than zero.");
      }

      updateData.priceRwf = dto.priceRwf;
    }

    if (dto.status) {
      updateData.status = dto.status;
    }

    const updatedTrip = await this.prisma.trip.update({
      where: {
        id
      },
      data: updateData,
      include: this.tripInclude
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "TRIP_UPDATED",
      entityType: "Trip",
      entityId: updatedTrip.id,
      metadata: this.toAuditMetadata({
        operatorId: updatedTrip.operatorId,
        updatedFields: updateData
      })
    });

    return updatedTrip;
  }

  async closeTrip(id: string, user: AuthUserPayload) {
    const trip = await this.findOne(id, user);

    if (trip.status !== TripStatus.OPEN && trip.status !== TripStatus.FULL) {
      throw new BadRequestException("Only open or full trips can be closed.");
    }

    const updatedTrip = await this.prisma.trip.update({
      where: {
        id
      },
      data: {
        status: TripStatus.CLOSED,
        closedByUserId: user.sub
      },
      include: this.tripInclude
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "TRIP_CLOSED",
      entityType: "Trip",
      entityId: updatedTrip.id,
      metadata: this.toAuditMetadata({
        operatorId: updatedTrip.operatorId,
        routeId: updatedTrip.routeId,
        busId: updatedTrip.busId,
        status: updatedTrip.status,
        closedByUserId: user.sub
      })
    });

    return updatedTrip;
  }

  async cancelTrip(id: string, reason: string, user: AuthUserPayload) {
    const trip = await this.findOne(id, user);

    if (trip.status === TripStatus.DEPARTED) {
      throw new BadRequestException("Departed trips cannot be cancelled.");
    }

    if (trip.status === TripStatus.CANCELLED) {
      throw new BadRequestException("Trip is already cancelled.");
    }

    if (!reason || reason.trim().length < 3) {
      throw new BadRequestException("Cancellation reason is required.");
    }

    const updatedTrip = await this.prisma.trip.update({
      where: {
        id
      },
      data: {
        status: TripStatus.CANCELLED,
        cancellationReason: reason.trim(),
        cancelledByUserId: user.sub
      },
      include: this.tripInclude
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "TRIP_CANCELLED",
      entityType: "Trip",
      entityId: updatedTrip.id,
      metadata: this.toAuditMetadata({
        operatorId: updatedTrip.operatorId,
        routeId: updatedTrip.routeId,
        busId: updatedTrip.busId,
        reason: reason.trim(),
        confirmedCount: updatedTrip.confirmedCount,
        reservedCount: updatedTrip.reservedCount,
        cancelledByUserId: user.sub
      })
    });

    return updatedTrip;
  }

  async changeBus(id: string, busId: string, user: AuthUserPayload) {
    const trip = await this.findOne(id, user);

    if (trip.status === TripStatus.CANCELLED) {
      throw new BadRequestException("Cancelled trips cannot be changed.");
    }

    if (trip.status === TripStatus.DEPARTED) {
      throw new BadRequestException("Departed trips cannot be changed.");
    }

    if (!busId) {
      throw new BadRequestException("Bus id is required.");
    }

    const bus = await this.prisma.bus.findUnique({
      where: {
        id: busId
      }
    });

    if (!bus) {
      throw new NotFoundException("Bus not found");
    }

    if (bus.operatorId !== trip.operatorId) {
      throw new BadRequestException("Bus does not belong to this operator.");
    }

    const occupiedSeats = trip.confirmedCount + trip.reservedCount;

    if (bus.capacity < occupiedSeats) {
      throw new BadRequestException(
        "Selected bus does not have enough capacity for existing bookings."
      );
    }

    const newPlatformCapacity = Math.min(trip.capacity, bus.capacity);

    const updatedTrip = await this.prisma.trip.update({
      where: {
        id
      },
      data: {
        busId,
        capacity: newPlatformCapacity
      },
      include: this.tripInclude
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "TRIP_BUS_CHANGED",
      entityType: "Trip",
      entityId: updatedTrip.id,
      metadata: this.toAuditMetadata({
        operatorId: updatedTrip.operatorId,
        oldBusId: trip.busId,
        newBusId: busId,
        previousPlatformCapacity: trip.capacity,
        newPlatformCapacity,
        physicalBusCapacity: bus.capacity,
        confirmedCount: trip.confirmedCount,
        reservedCount: trip.reservedCount
      })
    });

    return updatedTrip;
  }

    private readonly tripInclude = {
      operator: true,
      route: true,
      bus: true,
      createdByUser: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phoneNumber: true,
          role: true
        }
      },
      closedByUser: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phoneNumber: true,
          role: true
        }
      },
      cancelledByUser: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phoneNumber: true,
          role: true
        }
      }
    };

  private assertTripStaffOwnsTrip(user: AuthUserPayload, trip: { createdByUserId: string | null }) {
    if (user.role === "TRIP_STAFF" && trip.createdByUserId !== user.sub) {
      throw new NotFoundException("Trip not found");
    }
  }

  private toAuditMetadata(value: unknown) {
    return JSON.parse(JSON.stringify(value));
  }
}