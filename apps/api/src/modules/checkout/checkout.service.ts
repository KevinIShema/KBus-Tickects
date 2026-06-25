import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ConfirmCheckoutDto } from "./dto/confirm-checkout.dto";
import { PaymentsService } from "../payments/payments.service";
import { FiscalService } from "../fiscal/fiscal.service";
import {
  FiscalDocumentStatus,
  PaymentStatus,
  TicketStatus,
  BookingStatus
} from "@prisma/client";
import { AuthUserPayload } from "src/common/types/auth-user-payload";
import { AuditService } from "../audit/audit.service";
import { createTicketQrPayload } from "../tickets/ticket-qr";

type LockedTripRow = {
  id: string;
  operatorId: string;
  capacity: number;
  reservedCount: number;
  confirmedCount: number;
  priceRwf: number;
  status: string;
  departureTime: Date;
  bookingClosesAt: Date;
};

@Injectable()
export class CheckoutService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
    private readonly fiscalService: FiscalService,
    private readonly audit: AuditService   
  ) {}

  async confirm(dto: ConfirmCheckoutDto, user: AuthUserPayload) {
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

      if (seatHold.releasedAt) {
        throw new BadRequestException("Seat hold has already been released.");
      }

      if (seatHold.expiresAt <= now) {
        throw new BadRequestException(
          "Seat hold has expired. Please search again."
        );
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
          "departureTime",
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

      if (trip.departureTime <= now) {
        throw new BadRequestException("This trip has already departed.");
      }

      if (trip.bookingClosesAt <= now) {
        throw new BadRequestException("Booking is closed for this trip.");
      }

      const passenger = await this.prisma.user.findUnique({
        where: {
          id: user.sub
        }
      });

      if (!passenger || passenger.role !== "PASSENGER" || !passenger.isActive) {
        throw new BadRequestException("Passenger account is not active.");
      }

      const passengerContactPhoneNumber = this.normalizePhoneNumber(
        passenger.phoneNumber
      );

      const paymentPhoneNumber = this.normalizePhoneNumber(
        dto.paymentPhoneNumber || dto.phoneNumber || passengerContactPhoneNumber
      );

      if (!paymentPhoneNumber) {
        throw new BadRequestException(
          "Payment phone number is required for MTN MoMo payment."
        );
      }

      // const availableSeats =
      //   trip.capacity - trip.confirmedCount - trip.reservedCount;

      // if (availableSeats < seatHold.passengerCount) {
      //   throw new BadRequestException("Not enough seats available.");
      // }

      const operator = await tx.operator.findUnique({
        where: {
          id: trip.operatorId
        }
      });

      if (!operator) {
        throw new NotFoundException("Operator not found");
      }

      const operatorPaymentAccount = await tx.operatorPaymentAccount.findFirst({
        where: {
          operatorId: trip.operatorId,
          isActive: true,
          isDefault: true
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

      const publicNumbers = await this.generateDailyPublicNumbers(tx);
      const passengerCount = seatHold.passengerCount;

      const booking = await tx.booking.create({
        data: {
          bookingRef,
          bookingNumber: publicNumbers.bookingNumber,
          userId: passenger.id,
          operatorId: trip.operatorId,
          tripId: trip.id,
          reservationId: seatHold.id,
          passengerName: passenger.fullName || dto.passengerName,
          phoneNumber: passengerContactPhoneNumber,
          email: passenger.email || dto.email,
          passengerCount,
          totalAmountRwf,
          status: BookingStatus.PENDING_PAYMENT
        }
      });

      const paymentResult = await this.paymentsService.initiatePayment({
        bookingId: booking.id,
        phoneNumber: paymentPhoneNumber,
        amountRwf: booking.totalAmountRwf,
        description: `K-BUS ticket payment for booking ${booking.bookingNumber}`
      });

      const mappedPaymentStatus = this.mapPaymentStatus(paymentResult.status);

      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          reservationId: seatHold.id,
          operatorId: trip.operatorId,
          operatorPaymentAccountId: operatorPaymentAccount?.id,
          phoneNumber: paymentPhoneNumber,
          provider: paymentResult.provider,
          providerRef: paymentResult.providerReference,
          externalReference: `KBUS-${booking.bookingNumber}`,
          settlementMode: "DIRECT_TO_OPERATOR",
          amountRwf: booking.totalAmountRwf,
          status: mappedPaymentStatus,
          receiverLabel:
            operatorPaymentAccount?.accountName ||
            operator.tradingName ||
            operator.legalName,
          receiverPhone: operatorPaymentAccount?.phoneNumber,
          receiverCode:
            operatorPaymentAccount?.merchantCode ||
            operatorPaymentAccount?.subMerchantId ||
            operatorPaymentAccount?.manualReference,
          rawRequest: {
            paymentPhoneNumber,
            passengerAccountPhoneNumber: passengerContactPhoneNumber,
            bookingContactPhoneNumber: booking.phoneNumber
          },
          rawResponse: {
            message: paymentResult.message,
            provider: paymentResult.provider,
            providerReference: paymentResult.providerReference,
            status: paymentResult.status,
            providerRawResponse: paymentResult.rawResponse || null
          },
          
          confirmedAt:
            mappedPaymentStatus === PaymentStatus.SUCCESSFUL ? now : undefined,
          failedAt: mappedPaymentStatus === PaymentStatus.FAILED ? now : undefined
        }
      });

      await this.audit.log({
        actorUserId: user.sub,
        action: "PAYMENT_INITIATED",
        entityType: "Payment",
        entityId: payment.id,
        metadata: {
          bookingId: booking.id,
          operatorId: trip.operatorId,
          amountRwf: booking.totalAmountRwf,
          provider: payment.provider,
          providerRef: payment.providerRef,
          phoneNumber: paymentPhoneNumber,
          passengerAccountPhoneNumber: passengerContactPhoneNumber,
          bookingContactPhoneNumber: booking.phoneNumber
        }
      });




      if (mappedPaymentStatus !== PaymentStatus.SUCCESSFUL) {
        return {
          message: "Payment is pending",
          booking,
          payment
        };
      }

      const confirmedBooking = await tx.booking.update({
        where: {
          id: booking.id
        },
        data: {
          status: BookingStatus.CONFIRMED
        }
      });

      const createdTicket = await tx.ticket.create({
        data: {
          bookingId: booking.id,
          tripId: trip.id,
          ticketRef,
          ticketNumber: publicNumbers.ticketNumber,
          qrPayload: "PENDING_QR_PAYLOAD",
          status: TicketStatus.VALID
        }
      });

      const signedQrPayload = createTicketQrPayload({
        ticketId: createdTicket.id,
        bookingId: booking.id,
        tripId: trip.id
      });

      const ticket = await tx.ticket.update({
        where: {
          id: createdTicket.id
        },
        data: {
          qrPayload: signedQrPayload
        }
      });

      const passengerReceiptProviderResult =
        await this.fiscalService.issueDocument({
          bookingId: booking.id,
          operatorId: trip.operatorId,
          documentType: "OPERATOR_PASSENGER_RECEIPT",
          sellerName: operator.tradingName,
          sellerTin: operator.tin,
          buyerName: booking.passengerName,
          buyerTin: null,
          grossAmountRwf: booking.totalAmountRwf,
          taxCategory: "EXEMPT"
        });

      const passengerReceipt = await tx.fiscalDocument.create({
        data: {
          bookingId: booking.id,
          operatorId: trip.operatorId,
          documentType: "OPERATOR_PASSENGER_RECEIPT",
          status: FiscalDocumentStatus[passengerReceiptProviderResult.status],
          sellerName: operator.tradingName,
          sellerTin: operator.tin,
          buyerName: booking.passengerName,
          buyerTin: null,
          itemName: `Passenger bus ticket - ${publicNumbers.ticketNumber}`,
          grossAmountRwf: booking.totalAmountRwf,
          vatAmountRwf: 0,
          taxCategory: "EXEMPT",
          platformCommissionRwf: 0,
          operatorPayoutRwf: booking.totalAmountRwf,
          mockInvoiceNumber: passengerReceiptProviderResult.invoiceNumber,
          verificationCode: passengerReceiptProviderResult.verificationCode,
          officialReceiptNumber: passengerReceiptProviderResult.invoiceNumber,
          issuedAt: now,
          rawRequest: {
            bookingId: booking.id,
            operatorId: trip.operatorId,
            documentType: "OPERATOR_PASSENGER_RECEIPT",
            ticketNumber: publicNumbers.ticketNumber
          },
          rawResponse: passengerReceiptProviderResult
        }
      });

      const platformInvoiceProviderResult =
        await this.fiscalService.issueDocument({
          bookingId: booking.id,
          operatorId: trip.operatorId,
          documentType: "PLATFORM_COMMISSION_INVOICE",
          sellerName: "K-BUS Platform Ltd",
          sellerTin: "PLATFORM-TIN-TBD",
          buyerName: operator.legalName,
          buyerTin: operator.tin,
          grossAmountRwf: platformCommissionRwf,
          taxCategory: "VATABLE"
        });

      const platformInvoice = await tx.fiscalDocument.create({
        data: {
          bookingId: booking.id,
          operatorId: operator.id,
          documentType: "PLATFORM_COMMISSION_INVOICE",
          status: FiscalDocumentStatus[platformInvoiceProviderResult.status],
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
          mockInvoiceNumber: platformInvoiceProviderResult.invoiceNumber,
          verificationCode: platformInvoiceProviderResult.verificationCode,
          officialReceiptNumber: platformInvoiceProviderResult.invoiceNumber,
          issuedAt: now,
          rawRequest: {
            bookingId: booking.id,
            operatorId: trip.operatorId,  
            documentType: "PLATFORM_COMMISSION_INVOICE",
            ticketNumber: publicNumbers.ticketNumber
          },
          rawResponse: platformInvoiceProviderResult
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

      const newConfirmedCount = trip.confirmedCount + seatHold.passengerCount;

      if (newConfirmedCount > trip.capacity) {
        throw new BadRequestException(
          "Trip capacity exceeded. Cannot confirm this booking."
        );
      }

      const newReservedCount = Math.max(
        0,
        trip.reservedCount - seatHold.passengerCount
      );

      await tx.trip.update({
        where: {
          id: trip.id
        },
        data: {
          reservedCount: newReservedCount,
          confirmedCount: newConfirmedCount
        }
      });

      const smsFallbackMessage = [
        `K-BUS Ticket ${ticket.ticketNumber}`,
        `Booking ${booking.bookingNumber}`,
        `${fullTrip.route.origin} to ${fullTrip.route.destination}`,
        `Departure: ${fullTrip.departureTime.toISOString()}`,
        `Passengers: ${booking.passengerCount}`,
        `Amount: ${booking.totalAmountRwf} RWF`,
        `Show this ticket number to the driver if QR is unavailable.`
      ].join("\n");

      await tx.notificationLog.create({
        data: {
          channel: "SMS",
          provider: "MOCK_SMS",
          recipient: booking.phoneNumber,
          subject: "K-BUS Ticket",
          message: smsFallbackMessage,
          status: "SENT",
          entityType: "Ticket",
          entityId: ticket.id,
          metadata: {
            bookingId: booking.id,
            bookingNumber: booking.bookingNumber,
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            operatorId: trip.operatorId,
            tripId: trip.id
          }
        }
      });

      return {
        message: "Checkout completed successfully",
        booking: confirmedBooking,
        payment,
        ticket,
        passengerReceipt: {
          invoiceNumber:
            passengerReceipt.officialReceiptNumber ||
            passengerReceipt.mockInvoiceNumber,
          officialReceiptNumber: passengerReceipt.officialReceiptNumber,
          issuedAt: passengerReceipt.issuedAt,
          sellerName: passengerReceipt.sellerName,
          amountRwf: passengerReceipt.grossAmountRwf
        },

        // platformInvoice: {
        //   invoiceNumber: platformInvoice.mockInvoiceNumber,
        //   verificationCode: platformInvoice.verificationCode,
        //   sellerName: platformInvoice.sellerName,
        //   sellerTin: platformInvoice.sellerTin,
        //   amountRwf: platformInvoice.grossAmountRwf,
        //   taxCategory: platformInvoice.taxCategory
        // },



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
            receiptNumber:
              passengerReceipt.officialReceiptNumber ||
              passengerReceipt.mockInvoiceNumber,
            issuedAt: passengerReceipt.issuedAt,
            sellerName: passengerReceipt.sellerName,
            amountRwf: passengerReceipt.grossAmountRwf
          },

          smsFallback: {
            phoneNumber: booking.phoneNumber,
            message: smsFallbackMessage
          }
        }
      };
    });
  }

  private mapPaymentStatus(
    status: "PENDING" | "SUCCESS" | "SUCCESSFUL" | "FAILED"
  ) {
    if (status === "SUCCESSFUL" || status === "SUCCESS") {
      return PaymentStatus.SUCCESSFUL;
    }

    if (status === "FAILED") {
      return PaymentStatus.FAILED;
    }

    return PaymentStatus.PENDING;
  }

  private normalizePhoneNumber(phoneNumber?: string | null) {
    if (!phoneNumber) {
      return "";
    }

    const digits = phoneNumber.replace(/\D/g, "");

    if (!digits) {
      return "";
    }

    if (digits.startsWith("250")) {
      return digits;
    }

    if (digits.startsWith("0")) {
      return `250${digits.slice(1)}`;
    }

    return digits;
  }

    

    private generateReference(prefix: string) {
      return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    }
         // unique  booking id and tickect number 


    private async generateDailyPublicNumbers(tx: any) {
      const bookingNumber = await this.generateUniquePublicNumber(tx);

      let ticketNumber = await this.generateUniquePublicNumber(tx);

      while (ticketNumber === bookingNumber) {
        ticketNumber = await this.generateUniquePublicNumber(tx);
      }

      return {
        bookingNumber,
        ticketNumber
      };
    }

    private async generateUniquePublicNumber(tx: any) {
      for (let attempt = 0; attempt < 50; attempt += 1) {
        const value = String(Math.floor(10000000 + Math.random() * 90000000));

        const existingBooking = await tx.booking.findFirst({
          where: {
            bookingNumber: value
          },
          select: {
            id: true
          }
        });

        if (existingBooking) {
          continue;
        }

        const existingTicket = await tx.ticket.findFirst({
          where: {
            ticketNumber: value
          },
          select: {
            id: true
          }
        });

        if (existingTicket) {
          continue;
        }

        return value;
      }

      throw new BadRequestException("Could not generate unique public number.");
    }
}