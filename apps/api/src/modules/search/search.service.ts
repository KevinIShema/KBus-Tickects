import { Injectable } from "@nestjs/common";
import { Prisma, TripStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SearchTripsDto } from "./dto/search-trips.dto";

function normalizeLocationName(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[’']/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const searchTripInclude = Prisma.validator<Prisma.TripInclude>()({
  operator: true,
  route: true,
  bus: true
});

type SearchTripWithDetails = Prisma.TripGetPayload<{
  include: typeof searchTripInclude;
}>;

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchTrips(query: SearchTripsDto) {
    const passengers = query.passengers ?? 1;

    const searchDate = new Date(query.date);
    const startOfDay = new Date(searchDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(searchDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const now = new Date();

    const originNormalized = normalizeLocationName(query.origin);
    const destinationNormalized = normalizeLocationName(query.destination);

    const trips = (await this.prisma.trip.findMany({
      where: {
        status: {
          in: [TripStatus.OPEN, TripStatus.FULL]
        },
        departureTime: {
          gte: startOfDay,
          lte: endOfDay,
          gt: now
        },
        bookingClosesAt: {
          gt: now
        }
      },
      include: searchTripInclude,
      orderBy: {
        departureTime: "asc"
      }
    })) as SearchTripWithDetails[];

    return trips
      .filter((trip) => {
        const route = trip.route as SearchTripWithDetails["route"] & {
          isActive?: boolean | null;
          originNormalized?: string | null;
          destinationNormalized?: string | null;
        };

        const routeIsActive = route.isActive !== false;

        const routeOrigin =
          route.originNormalized || normalizeLocationName(route.origin);

        const routeDestination =
          route.destinationNormalized || normalizeLocationName(route.destination);

        return (
          routeIsActive &&
          routeOrigin === originNormalized &&
          routeDestination === destinationNormalized
        );
      })
      .map((trip) => {
        const availableSeats =
          trip.capacity - trip.confirmedCount - trip.reservedCount;

        const isFull =
          trip.status === TripStatus.FULL || availableSeats < passengers;

        return {
          id: trip.id,
          operator: {
            id: trip.operator.id,
            tradingName: trip.operator.tradingName
          },
          route: {
            id: trip.route.id,
            origin: trip.route.origin,
            destination: trip.route.destination,
            boardingPoint: trip.route.boardingPoint,
            dropoffPoint: trip.route.dropoffPoint,
            estimatedMinutes: trip.route.estimatedMinutes
          },
          bus: {
            id: trip.bus.id,
            plateNumber: trip.bus.plateNumber,
            busType: trip.bus.busType,
            amenities: trip.bus.amenities
          },
          departureTime: trip.departureTime,
          bookingClosesAt: trip.bookingClosesAt,
          priceRwf: trip.priceRwf,
          capacity: trip.capacity,
          availableSeats: Math.max(availableSeats, 0),
          status: isFull ? TripStatus.FULL : trip.status,
          canBook: !isFull
        };
      });
  }
}