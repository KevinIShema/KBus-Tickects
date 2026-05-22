import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ConfirmCheckoutDto } from "./dto/confirm-checkout.dto";

type LockedTripRow = {
  id: string;
  operatorId: string;
  capacity: number;
  reservedCount: number;
  confirmedCount: number;
  priceRwf: number;
  status: string;
  bookingClosesAt: Date;
};

@Injectable()
export class CheckoutService {
  constructor(private readonly prisma: PrismaService) {}

  async confirm(dto: ConfirmCheckoutDto) {
    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const seatHold = await tx.reservation.findUnique({
        where: {
          id: dto.seatHoldId
        }
      });

      if (!seatHold) {
        throw new NotFoundException("Seat hold not found");
      }

      if (seatHold.isConfirmed) {
        throw new BadRequestException("Seat hold has already been used");
      }

      if (seatHold.expiresAt <= now) {
        throw new BadRequestException("Seat hold has expired. Please search again.");
      }

      const rows = await tx.$queryRaw<LockedTripRow[]>`
        SELECT 
          id,
          "operatorId",
          capacity,
          "reservedCount",
          "confirmedCount",
          "priceRwf",
          status,
          "bookingClosesAt"
        FROM "Trip"
        WHERE id = ${seatHold.tripId}
        FOR UPDATE
      `;

      const trip = rows[0];

      if (!trip) {
        throw new NotFoundException("Trip not found");
      }

      if (trip.status !== "OPEN") {
        throw new BadRequestException("Trip is not open for booking");
      }

      if (trip.bookingClosesAt <= now) {
        throw new BadRequestException("Booking has already closed for this trip");
      }

      const totalAmountRwf = trip.priceRwf * seatHold.passengerCount;

      const bookingRef = this.generateReference("KB");
      const ticketRef = this.generateReference("TKT");
      const providerRef = this.generateReference("MOCK-MOMO");

      const booking = await tx.booking.create({
        data: {
          bookingRef,
          userId: null,
          operatorId: trip.operatorId,
          tripId: trip.id,
          reservationId: seatHold.id,
          passengerName: dto.passengerName,
          phoneNumber: dto.phoneNumber,
          email: dto.email,
          passengerCount: seatHold.passengerCount,
          totalAmountRwf,
          status: "CONFIRMED"
        }
      });

      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          provider: "MOCK_MOMO",
          providerRef,
          phoneNumber: dto.phoneNumber,
          amountRwf: totalAmountRwf,
          status: "SUCCESSFUL",
          rawResponse: {
            message: "Mock payment successful. Replace with real MoMo callback later."
          }
        }
      });

      const qrPayload = JSON.stringify({
        ticketRef,
        bookingRef,
        tripId: trip.id,
        passengerCount: seatHold.passengerCount
      });

      const ticket = await tx.ticket.create({
        data: {
          bookingId: booking.id,
          tripId: trip.id,
          ticketRef,
          qrPayload,
          status: "VALID"
        }
      });

      await tx.reservation.update({
        where: {
          id: seatHold.id
        },
        data: {
          isConfirmed: true
        }
      });

      await tx.trip.update({
        where: {
          id: trip.id
        },
        data: {
          reservedCount: {
            decrement: seatHold.passengerCount
          },
          confirmedCount: {
            increment: seatHold.passengerCount
          }
        }
      });

      return {
        booking: {
          id: booking.id,
          bookingRef: booking.bookingRef,
          passengerName: booking.passengerName,
          phoneNumber: booking.phoneNumber,
          passengerCount: booking.passengerCount,
          totalAmountRwf: booking.totalAmountRwf,
          status: booking.status
        },
        payment: {
          id: payment.id,
          provider: payment.provider,
          providerRef: payment.providerRef,
          amountRwf: payment.amountRwf,
          status: payment.status
        },
        ticket: {
          id: ticket.id,
          ticketRef: ticket.ticketRef,
          qrPayload: ticket.qrPayload,
          status: ticket.status
        },
        message: "Booking confirmed and ticket issued."
      };
    });
  }

  private generateReference(prefix: string) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }
}
