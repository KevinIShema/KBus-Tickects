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
    const holdMinutes = 2;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + holdMinutes * 60 * 1000);

    if (dto.passengerCount <= 0) {
      throw new BadRequestException("Passenger count must be at least 1");
    }

    return this.prisma.$transaction(async (tx) => {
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

      await this.releaseExpiredSeatHoldsForLockedTrip(tx, dto.tripId, now);

      const refreshedRows = await tx.$queryRaw<LockedTripRow[]>`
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

      const freshTrip = refreshedRows[0];

      if (!freshTrip) {
        throw new NotFoundException("Trip not found");
      }

      if (freshTrip.status !== "OPEN") {
        throw new BadRequestException("This trip is not open for booking.");
      }

      if (freshTrip.departureTime <= now) {
        throw new BadRequestException("This trip has already departed.");
      }

      if (freshTrip.bookingClosesAt <= now) {
        throw new BadRequestException("Booking has already closed for this trip");
      }

      const availableSeats =
        freshTrip.capacity - freshTrip.confirmedCount - freshTrip.reservedCount;

      if (dto.passengerCount > availableSeats) {
        throw new BadRequestException("Not enough seats available");
      }

      const seatHold = await tx.reservation.create({
        data: {
          tripId: dto.tripId,
          phoneNumber: dto.phoneNumber,
          passengerCount: dto.passengerCount,
          expiresAt,
          isConfirmed: false,
          releasedAt: null
        }
      });

      await tx.trip.update({
        where: {
          id: dto.tripId
        },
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




    // async cleanupExpiredHolds() { 
    //   const now = new Date();

    //   await this.prisma.$transaction(async (tx) => {
    //     const expiredHolds = await tx.reservation.findMany({
    //       where: {
    //         isConfirmed: false,
    //         releasedAt: null,
    //         expiresAt: {
    //           lt: now
    //         }
    //       },
    //       select: {
    //         id: true,
    //         tripId: true,
    //         passengerCount: true
    //       }
    //     });

    //     for (const hold of expiredHolds) {
    //       await this.releaseExpiredSeatHoldsForLockedTrip(tx, hold.tripId, now);
    //     }
    //   });
    // } 

    

    async cleanupExpiredHolds(): Promise<{
      releasedHoldCount: number;
      releasedSeatCount: number;
    }> {
      const now = new Date();

      return this.prisma.$transaction(async (tx) => {
        const expiredTripRefs = await tx.reservation.findMany({
          where: {
            isConfirmed: false,
            releasedAt: null,
            expiresAt: {
              lt: now
            }
          },
          select: {
            tripId: true
          },
          distinct: ["tripId"]
        });

        let releasedHoldCount = 0;
        let releasedSeatCount = 0;

        for (const item of expiredTripRefs) {
          const result = await this.releaseExpiredSeatHoldsForLockedTrip(
            tx,
            item.tripId,
            now
          );

          releasedHoldCount += result.releasedHoldCount;
          releasedSeatCount += result.releasedSeatCount;
        }

        return {
          releasedHoldCount,
          releasedSeatCount
        };
      });
    }
















  // private async releaseExpiredSeatHoldsForLockedTrip(
  //   tx: any,
  //   tripId: string,
  //   now: Date
  // ) {






















    async releaseHold(holdId: string) {
      const now = new Date();

      return this.prisma.$transaction(async (tx) => {
        const hold = await tx.reservation.findUnique({
          where: {
            id: holdId
          },
          select: {
            id: true,
            tripId: true,
            passengerCount: true,
            isConfirmed: true,
            releasedAt: true
          }
        });

        if (!hold) {
          throw new NotFoundException("Seat hold not found");
        }

        if (hold.isConfirmed) {
          return {
            released: false,
            message: "Seat hold is already confirmed."
          };
        }

        if (hold.releasedAt) {
          return {
            released: false,
            message: "Seat hold was already released."
          };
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
          WHERE id = ${hold.tripId}
          FOR UPDATE
        `;

        const trip = rows[0];

        if (!trip) {
          throw new NotFoundException("Trip not found");
        }

        await tx.reservation.update({
          where: {
            id: hold.id
          },
          data: {
            releasedAt: now
          }
        });

        await tx.trip.update({
          where: {
            id: hold.tripId
          },
          data: {
            reservedCount: Math.max(0, trip.reservedCount - hold.passengerCount)
          }
        });

        return {
          released: true,
          releasedSeatCount: hold.passengerCount
        };
      });
    }
















    private async releaseExpiredSeatHoldsForLockedTrip(
      tx: any,
      tripId: string,
      now: Date
    ): Promise<{
      releasedHoldCount: number;
      releasedSeatCount: number;
    }> {

    



    const expiredHolds = await tx.reservation.findMany({
      where: {
        tripId,
        isConfirmed: false,
        releasedAt: null,
        expiresAt: {
          lt: now
        }
      },
      select: {
        id: true,
        passengerCount: true
      }
    });

    if (expiredHolds.length === 0) {
      return {
        releasedHoldCount: 0,
        releasedSeatCount: 0
      };
    }

    const expiredSeatCount = expiredHolds.reduce(
      (total, hold) => total + hold.passengerCount,
      0
    );

    await tx.reservation.updateMany({
      where: {
        id: {
          in: expiredHolds.map((hold) => hold.id)
        }
      },
      data: {
        releasedAt: now,
        isConfirmed: false
      }
    });

    const trip = await tx.trip.findUnique({
      where: {
        id: tripId
      },
      select: {
        reservedCount: true
      }
    });

    if (!trip) {
      return {
        releasedHoldCount: 0,
        releasedSeatCount: 0
      };
    }

    await tx.trip.update({
      where: {
        id: tripId
      },
      data: {
        reservedCount: Math.max(0, trip.reservedCount - expiredSeatCount)
      }
    });
    return {
      releasedHoldCount: expiredHolds.length,
      releasedSeatCount: expiredSeatCount
    };
  }
}