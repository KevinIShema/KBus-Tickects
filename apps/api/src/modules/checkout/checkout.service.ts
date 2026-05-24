import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ConfirmCheckoutDto } from "./dto/confirm-checkout.dto";
import { NotificationsService } from "../notifications/notifications.service";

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
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService
  ) {}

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

      const commissionRatePercent = operator.commissionRate
        ? Number(operator.commissionRate)
        : 10;

      const platformCommissionRwf = Math.round(
        (totalAmountRwf * commissionRatePercent) / 100
      );

      const operatorPayoutRwf = totalAmountRwf - platformCommissionRwf;

      const bookingRef = this.generateReference("KB-INT");
      const ticketRef = this.generateReference("TKT-INT");
      const providerRef = this.generateReference("MOCK-MOMO");

      const publicNumbers = await this.generateDailyPublicNumbers(tx);

      const booking = await tx.booking.create({
        data: {
          bookingRef,
          bookingNumber: publicNumbers.bookingNumber,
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
        ticketNumber: publicNumbers.ticketNumber,
        bookingNumber: publicNumbers.bookingNumber,
        passengerCount: seatHold.passengerCount
      });

      const ticket = await tx.ticket.create({
        data: {
          bookingId: booking.id,
          tripId: trip.id,
          ticketRef,
          ticketNumber: publicNumbers.ticketNumber,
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
          itemName: `Passenger bus ticket - ${publicNumbers.ticketNumber}`,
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
          itemName: `Digital ticketing commission - ${publicNumbers.ticketNumber}`,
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


      const fullTrip = await tx.trip.findUnique({
        where: {
          id: trip.id
        },
        include: {
          operator: true,
          route: true,
          bus: true
        }
      });

      if (!fullTrip) {
        throw new NotFoundException("Trip not found after checkout");
      }

      const smsFallbackMessage = [
        `K-BUS Ticket ${ticket.ticketNumber}`,
        `Booking ${booking.bookingNumber}`,
        `${fullTrip.route.origin} to ${fullTrip.route.destination}`,
        `Departure: ${fullTrip.departureTime.toISOString()}`,
        `Passengers: ${booking.passengerCount}`,
        `Amount: ${booking.totalAmountRwf} RWF`,
        `Show this ticket number to the driver if QR is unavailable.`
      ].join("\n");


      await this.notifications.createMockSms({
        recipient: booking.phoneNumber,
        message: smsFallbackMessage,
        entityType: "Booking",
        entityId: booking.id,
        metadata: {
          bookingId: booking.id,
          bookingNumber: booking.bookingNumber,
          ticketId: ticket.id,
          ticketNumber: ticket.ticketNumber,
          operatorId: fullTrip.operatorId,
          tripId: fullTrip.id
        }
      });

      return {
        booking: {
          id: booking.id,
          bookingNumber: booking.bookingNumber,
          passengerName: booking.passengerName,
          phoneNumber: booking.phoneNumber,
          passengerCount: booking.passengerCount,
          totalAmountRwf: booking.totalAmountRwf,
          status: booking.status
        },
        payment: {
          id: payment.id,
          provider: payment.provider,
          amountRwf: payment.amountRwf,
          status: payment.status
        },
        ticket: {
          id: ticket.id,
          ticketNumber: ticket.ticketNumber,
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
        passengerTicket: {
          ticketNumber: ticket.ticketNumber,
          bookingNumber: booking.bookingNumber,
          passengerName: booking.passengerName,
          phoneNumber: booking.phoneNumber,
          email: booking.email,
          passengerCount: booking.passengerCount,
          totalAmountRwf: booking.totalAmountRwf,
          qrPayload: ticket.qrPayload,
          status: ticket.status,
          route: {
            origin: fullTrip.route.origin,
            destination: fullTrip.route.destination,
            boardingPoint: fullTrip.route.boardingPoint,
            dropoffPoint: fullTrip.route.dropoffPoint
          },
          trip: {
            departureTime: fullTrip.departureTime,
            bookingClosesAt: fullTrip.bookingClosesAt,
            busPlateNumber: fullTrip.bus.plateNumber,
            busType: fullTrip.bus.busType
          },
          operator: {
            id: fullTrip.operator.id,
            tradingName: fullTrip.operator.tradingName,
            legalName: fullTrip.operator.legalName,
            phoneNumber: fullTrip.operator.phoneNumber
          },
          operatorReceipt: {
            receiptNumber: operatorReceipt.mockInvoiceNumber,
            verificationCode: operatorReceipt.verificationCode,
            sellerName: operatorReceipt.sellerName,
            sellerTin: operatorReceipt.sellerTin,
            amountRwf: operatorReceipt.grossAmountRwf,
            taxCategory: operatorReceipt.taxCategory
          },
          smsFallback: {
            phoneNumber: booking.phoneNumber,
            message: smsFallbackMessage
          }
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

  private async generateDailyPublicNumbers(tx: any) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const numericCode = this.generateRandomNumericCode(8);

      const existingTicket = await tx.ticket.findUnique({
        where: {
          ticketNumber: numericCode
        }
      });

      const existingBooking = await tx.booking.findUnique({
        where: {
          bookingNumber: numericCode
        }
      });

      if (!existingTicket && !existingBooking) {
        return {
          ticketNumber: numericCode,
          bookingNumber: numericCode
        };
      }
    }

    throw new BadRequestException("Could not generate a unique public ticket number");
  }

  private generateRandomNumericCode(length: number) {
    let code = "";

    for (let index = 0; index < length; index++) {
      code += Math.floor(Math.random() * 10).toString();
    }

    if (code.startsWith("0")) {
      code = "1" + code.slice(1);
    }

    return code;
  }
  private getDateCode() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");

    return `${yy}${mm}${dd}`;
  }

  private generateReference(prefix: string) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }
}
