import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTripDto } from "./dto/create-trip.dto";
import { UpdateTripDto } from "./dto/update-trip.dto";

@Injectable()
export class TripsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTripDto) {
    const operator = await this.prisma.operator.findUnique({
      where: { id: dto.operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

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

    return this.prisma.trip.create({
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
  }

  findAll() {
    return this.prisma.trip.findMany({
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

  async findOne(id: string) {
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

    return trip;
  }

  async update(id: string, dto: UpdateTripDto) {
    await this.findOne(id);

    const updateData: Record<string, unknown> = {};

    if (dto.routeId) {
      updateData.routeId = dto.routeId;
    }

    if (dto.busId) {
      const bus = await this.prisma.bus.findUnique({
        where: { id: dto.busId }
      });

      if (!bus) {
        throw new NotFoundException("Bus not found");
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
