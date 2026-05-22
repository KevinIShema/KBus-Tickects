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

      const operator = await tx.operator.findUnique({
        where: {
          id: trip.operatorId
        }
      });

      if (!operator) {
        throw new NotFoundException("Operator not found");
      }

      const totalAmountRwf = trip.priceRwf * seatHold.passengerCount;

      // MVP commission rule.
      // Later this should come from operator.commissionRate or a commission contract table.
      const commissionRatePercent = operator.commissionRate
        ? Number(operator.commissionRate)
        : 10;

      const platformCommissionRwf = Math.round(
        (totalAmountRwf * commissionRatePercent) / 100
      );

      const operatorPayoutRwf = totalAmountRwf - platformCommissionRwf;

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

      const operatorReceipt = await tx.fiscalDocument.create({
        data: {
          bookingId: booking.id,
          operatorId: operator.id,
          documentType: "OPERATOR_PASSENGER_RECEIPT",
          status: "MOCKED",
          sellerName: operator.legalName,
          sellerTin: operator.tin,
          buyerName: booking.passengerName,
          buyerPhone: booking.phoneNumber,
          itemName: `Passenger bus ticket - Booking ${booking.bookingRef}`,
          grossAmountRwf: totalAmountRwf,
          vatAmountRwf: 0,
          taxCategory: "EXEMPT",
          platformCommissionRwf,
          operatorPayoutRwf,
          mockInvoiceNumber: this.generateReference("MOCK-OP-EBM"),
          verificationCode: this.generateReference("VERIFY")
        }
      });

      const platformInvoice = await tx.fiscalDocument.create({
        data: {
          bookingId: booking.id,
          operatorId: operator.id,
          documentType: "PLATFORM_COMMISSION_INVOICE",
          status: "MOCKED",
          sellerName: "K-BUS Platform Ltd",
          sellerTin: "PLATFORM-TIN-TBD",
          buyerName: operator.legalName,
          buyerTin: operator.tin,
          itemName: `Digital ticketing commission - Booking ${booking.bookingRef}`,
          grossAmountRwf: platformCommissionRwf,
          vatAmountRwf: 0,
          taxCategory: "VATABLE",
          platformCommissionRwf,
          operatorPayoutRwf,
          mockInvoiceNumber: this.generateReference("MOCK-KBUS-INV"),
          verificationCode: this.generateReference("VERIFY")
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
        passengerReceipt: {
          invoiceNumber: operatorReceipt.mockInvoiceNumber,
          verificationCode: operatorReceipt.verificationCode,
          sellerName: operatorReceipt.sellerName,
          sellerTin: operatorReceipt.sellerTin,
          amountRwf: operatorReceipt.grossAmountRwf,
          taxCategory: operatorReceipt.taxCategory
        },
        settlement: {
          grossTicketSalesRwf: totalAmountRwf,
          platformCommissionRwf,
          operatorPayoutRwf,
          platformInvoiceNumber: platformInvoice.mockInvoiceNumber
        },
        message: "Booking confirmed, ticket issued, and mock EBM documents created."
      };
    });
  }

  private generateReference(prefix: string) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }
}
