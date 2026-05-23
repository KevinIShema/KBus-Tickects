import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { SearchTripsDto } from "./dto/search-trips.dto";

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

    const trips = await this.prisma.trip.findMany({
      where: {
        status: "OPEN",
        operator: {
          status: "APPROVED"
        },
    
        bookingClosesAt: {
          gt: now
        },
        departureTime: {
          gte: startOfDay,
          lte: endOfDay
        },
        route: {
          origin: {
            contains: query.origin,
            mode: "insensitive"
          },
          destination: {
            contains: query.destination,
            mode: "insensitive"
          }
      
        }
        
      },
      include: {
        operator: true,
        route: true,
        bus: true
      },
      orderBy: {
        departureTime: "asc"
      }
    });

    return trips
      .map((trip) => {
        const availableSeats =
          trip.capacity - trip.confirmedCount - trip.reservedCount;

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
            busType: trip.bus.busType,
            amenities: trip.bus.amenities
          },
          departureTime: trip.departureTime,
          bookingClosesAt: trip.bookingClosesAt,
          priceRwf: trip.priceRwf,
          capacity: trip.capacity,
          availableSeats,
          status: trip.status
        };
      })
      .filter((trip) => trip.availableSeats >= passengers);
  }
}
