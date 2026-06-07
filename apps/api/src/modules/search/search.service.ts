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
  route: {
    include: {
      originStop: true,
      destinationStop: true,
      boardingStop: true,
      dropoffStop: true
    }
  },
  bus: true
});

type SearchTripWithDetails = Prisma.TripGetPayload<{
  include: typeof searchTripInclude;
}>;

function routeMatchesByStopIds({
  route,
  originStopId,
  destinationStopId
}: {
  route: SearchTripWithDetails["route"];
  originStopId: string;
  destinationStopId: string;
}) {
  if (!originStopId || !destinationStopId) {
    return false;
  }

  const originMatches =
    route.originStopId === originStopId || route.boardingStopId === originStopId;

  const destinationMatches =
    route.destinationStopId === destinationStopId ||
    route.dropoffStopId === destinationStopId;

  return originMatches && destinationMatches;
}

function routeMatchesByText({
  route,
  originNormalized,
  destinationNormalized
}: {
  route: SearchTripWithDetails["route"] & {
    originNormalized?: string | null;
    destinationNormalized?: string | null;
    boardingPointNormalized?: string | null;
  };
  originNormalized: string;
  destinationNormalized: string;
}) {
  const routeOrigin =
    route.originNormalized || normalizeLocationName(route.origin);

  const routeBoarding =
    route.boardingPointNormalized || normalizeLocationName(route.boardingPoint);

  const routeDestination =
    route.destinationNormalized || normalizeLocationName(route.destination);

  const routeDropoff = normalizeLocationName(route.dropoffPoint);

  const originMatches =
    routeOrigin === originNormalized || routeBoarding === originNormalized;

  const destinationMatches =
    routeDestination === destinationNormalized ||
    routeDropoff === destinationNormalized;

  return originMatches && destinationMatches;
}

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

    const origin = query.origin.trim();
    const destination = query.destination.trim();

    const originStopId = query.originStopId?.trim() || "";
    const destinationStopId = query.destinationStopId?.trim() || "";

    const originNormalized = normalizeLocationName(origin);
    const destinationNormalized = normalizeLocationName(destination);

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
          boardingPointNormalized?: string | null;
        };

        const routeIsActive = route.isActive !== false;

        if (!routeIsActive) {
          return false;
        }

        const stopIdMatch = routeMatchesByStopIds({
          route,
          originStopId,
          destinationStopId
        });

        if (stopIdMatch) {
          return true;
        }

        return routeMatchesByText({
          route,
          originNormalized,
          destinationNormalized
        });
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
            origin: trip.route.originStop?.displayName || trip.route.origin,
            destination:
              trip.route.destinationStop?.displayName || trip.route.destination,
            boardingPoint:
              trip.route.boardingStop?.displayName || trip.route.boardingPoint,
            dropoffPoint:
              trip.route.dropoffStop?.displayName || trip.route.dropoffPoint,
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