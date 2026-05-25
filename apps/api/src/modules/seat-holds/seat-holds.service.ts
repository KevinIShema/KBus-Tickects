import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSeatHoldDto } from "./dto/create-seat-hold.dto";


type LockedTripRow = {
  id: string;
  capacity: number;
  reservedCount: number;
  confirmedCount: number;
  status: string;
  departureTime: Date;
  bookingClosesAt: Date;
};

@Injectable()
export class SeatHoldsService {
  constructor(private readonly prisma: PrismaService) {}



  async create(dto: CreateSeatHoldDto) {
    const holdMinutes = 5;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + holdMinutes * 60 * 1000);

    return this.prisma.$transaction(async (tx) => {
      const expiredHolds = await tx.reservation.findMany({
        where: {
          tripId: dto.tripId,
          isConfirmed: false,
          expiresAt: {
            lt: now
          }
        }
      });

      const expiredSeatCount = expiredHolds.reduce(
        (total, hold) => total + hold.passengerCount,
        0
      );

      if (expiredHolds.length > 0) {
        await tx.reservation.deleteMany({
          where: {
            id: {
              in: expiredHolds.map((hold) => hold.id)
            }
          }
        });

        await tx.trip.update({
          where: { id: dto.tripId },
          data: {
            reservedCount: {
              decrement: expiredSeatCount
            }
          }
        });
      }

      const rows = await tx.$queryRaw<LockedTripRow[]>`
        SELECT 
          id,
          capacity,
          "reservedCount",
          "confirmedCount",
          "departureTime",
          status,
          "bookingClosesAt"
        FROM "Trip"
        WHERE id = ${dto.tripId}
        FOR UPDATE
      `;

      const trip = rows[0];

      if (!trip) {
        throw new NotFoundException("Trip not found");
      }

      if (trip.status !== "OPEN") {
        throw new BadRequestException("Trip is not open for booking");
      }
      
      if (trip.departureTime <= now) {
        throw new BadRequestException("This trip has already departed.");
      }


      if (trip.bookingClosesAt <= now) {
        throw new BadRequestException("Booking has already closed for this trip");
      }
      

      if (trip.status !== "OPEN") {
        throw new BadRequestException("This trip is not open for booking.");
      }
      const availableSeats =
        trip.capacity - trip.confirmedCount - trip.reservedCount;

      if (dto.passengerCount > availableSeats) {
        throw new BadRequestException("Not enough seats available");
      }

      const seatHold = await tx.reservation.create({
        data: {
          tripId: dto.tripId,
          phoneNumber: dto.phoneNumber,
          passengerCount: dto.passengerCount,
          expiresAt,
          isConfirmed: false
        }
      });

      await tx.trip.update({
        where: { id: dto.tripId },
        data: {
          reservedCount: {
            increment: dto.passengerCount
          }
        }
      });

      return {
        id: seatHold.id,
        tripId: seatHold.tripId,
        phoneNumber: seatHold.phoneNumber,
        passengerCount: seatHold.passengerCount,
        expiresAt: seatHold.expiresAt,
        expiresInSeconds: holdMinutes * 60,
        message: "Seats held temporarily. Complete payment to confirm ticket."
      };
    });
  }
}
