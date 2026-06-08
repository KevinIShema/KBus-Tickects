// // 




// import {
//   BadRequestException,
//   ForbiddenException,
//   Injectable,
//   NotFoundException
// } from "@nestjs/common";
// import {
//   BookingStatus,
//   FiscalDocumentStatus,
//   PaymentStatus,
//   TicketStatus
// } from "@prisma/client";
// import type { AuthUserPayload } from "../../common/types/auth-user-payload";
// import { PrismaService } from "../prisma/prisma.service";
// import { FiscalService } from "../fiscal/fiscal.service";
// import { createPaymentProvider } from "./providers/payment-provider.factory";
// import {
//   InitiatePaymentInput,
//   InitiatePaymentResult,
//   PaymentProviderName,
//   VerifyPaymentInput,
//   VerifyPaymentResult
// } from "./providers/payment-provider.interface";

// import { CreateOperatorPaymentAccountDto } from "./dto/create-operator-payment-account.dto";

// @Injectable()
// export class PaymentsService {
//   private readonly providerName =
//     (process.env.PAYMENT_PROVIDER as PaymentProviderName | undefined) || "MOCK";

//   private readonly provider = createPaymentProvider(this.providerName);

//   constructor(
//     private readonly prisma: PrismaService,
//     private readonly fiscalService: FiscalService
//   ) {}

//   initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
//     return this.provider.initiatePayment(input);
//   }

//   verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult> {
//     return this.provider.verifyPayment(input);
//   }

//   getActiveProviderName() {
//     return this.provider.name;
//   }



//   async getPaymentStatus(paymentId: string, user?: AuthUserPayload) {
//     const payment = await this.prisma.payment.findUnique({
//       where: {
//         id: paymentId
//       },
//       include: {
//         booking: {
//           include: {
//             ticket: true
//           }
//         }
//       }
//     });

//     if (!payment) {
//       throw new NotFoundException("Payment not found");
//     }

//     if (
//       user &&
//       user.role !== "PLATFORM_ADMIN" &&
//       user.role !== "PASSENGER" &&
//       user.operatorId !== payment.booking.operatorId
//     ) {
//       throw new ForbiddenException("You cannot view this payment");
//     }

//     return {
//       paymentId: payment.id,
//       bookingId: payment.bookingId,
//       status: payment.status,
//       ticketId: payment.booking.ticket?.id || null,
//       hasTicket: Boolean(payment.booking.ticket)
//     };
//   }





//   async findMyOperatorPaymentAccounts(user: AuthUserPayload) {
//     if (
//       user.role !== "OPERATOR_ADMIN" &&
//       user.role !== "TRIP_STAFF"
//     ) {
//       throw new ForbiddenException("Only operator users can view payment accounts");
//     }

//     if (!user.operatorId) {
//       throw new ForbiddenException("User is not linked to an operator");
//     }

//     return this.prisma.operatorPaymentAccount.findMany({
//       where: {
//         operatorId: user.operatorId,
//         isActive: true
//       },
//       orderBy: [
//         {
//           isDefault: "desc"
//         },
//         {
//           createdAt: "desc"
//         }
//       ]
//     });
//   }

//   async createMyOperatorPaymentAccount(
//     dto: CreateOperatorPaymentAccountDto,
//     user: AuthUserPayload
//   ) {
//     if (user.role !== "OPERATOR_ADMIN") {
//       throw new ForbiddenException("Only operator admins can create payment accounts");
//     }

//     if (!user.operatorId) {
//       throw new ForbiddenException("User is not linked to an operator");
//     }


//     return this.prisma.$transaction(async (tx) => {
//       if (dto.isDefault) {
//         await tx.operatorPaymentAccount.updateMany({
//           where: {
//             operatorId: user.operatorId ?? undefined,
//             isDefault: true
//           },
//           data: {
//             isDefault: false
//           }
//         });
//       }


//       if (!user.operatorId) {
//         throw new ForbiddenException("Operator account required");
//       }


//       return tx.operatorPaymentAccount.create({
//         data: {
//           operatorId: user.operatorId,
//           provider: dto.provider,
//           accountType: dto.accountType,
//           settlementMode: "DIRECT_TO_OPERATOR",
//           accountName: dto.accountName || null,
//           phoneNumber: dto.phoneNumber || null,
//           merchantCode: dto.merchantCode || null,
//           bankName: dto.bankName || null,
//           bankAccountNo: dto.bankAccountNo || null,
//           subMerchantId: dto.subMerchantId || null,
//           manualReference: dto.manualReference || null,
//           isDefault: dto.isDefault ?? false,
//           isVerified: false,
//           isActive: true,
//           createdByUserId: user.sub
//         }
//       });
//     });
//   }

//   async setDefaultOperatorPaymentAccount(id: string, user: AuthUserPayload) {
//     if (user.role !== "OPERATOR_ADMIN") {
//       throw new ForbiddenException("Only operator admins can update payment accounts");
//     }

//     if (!user.operatorId) {
//       throw new ForbiddenException("User is not linked to an operator");
//     }

//     const account = await this.prisma.operatorPaymentAccount.findFirst({
//       where: {
//         id,
//         operatorId: user.operatorId,
//         isActive: true
//       }
//     });

//     if (!account) {
//       throw new NotFoundException("Payment account not found");
//     }

//     return this.prisma.$transaction(async (tx) => {
//       await tx.operatorPaymentAccount.updateMany({
//         where: {
//           operatorId: user.operatorId ?? undefined,
//           isDefault: true
//         },
//         data: {
//           isDefault: false
//         }
//       });

//       return tx.operatorPaymentAccount.update({
//         where: {
//           id
//         },
//         data: {
//           isDefault: true
//         }
//       });
//     });
//   }

//   async deactivateOperatorPaymentAccount(id: string, user: AuthUserPayload) {
//     if (user.role !== "OPERATOR_ADMIN") {
//       throw new ForbiddenException("Only operator admins can remove payment accounts");
//     }

//     if (!user.operatorId) {
//       throw new ForbiddenException("User is not linked to an operator");
//     }

//     const account = await this.prisma.operatorPaymentAccount.findFirst({
//       where: {
//         id,
//         operatorId: user.operatorId,
//         isActive: true
//       }
//     });

//     if (!account) {
//       throw new NotFoundException("Payment account not found");
//     }

//     return this.prisma.operatorPaymentAccount.update({
//       where: {
//         id
//       },
//       data: {
//         isActive: false,
//         isDefault: false
//       }
//     });
//   }



//   private async releaseSeatHold(bookingId: string) {
//     const booking = await this.prisma.booking.findUnique({
//       where: {
//         id: bookingId
//       },
//       include: {
//         reservation: true,
//         trip: true,
//         ticket: true,
//         payment: true
//       }
//     });

//     if (!booking) return;

//     // Do not release seats for a completed booking.
//     if (
//       booking.status === "CONFIRMED" ||
//       booking.ticket ||
//       booking.payment?.status === "SUCCESSFUL"
//     ) {
//       return;
//     }

//     const reservation = booking.reservation;

//     if (!reservation) {
//       await this.prisma.booking.update({
//         where: {
//           id: bookingId
//         },
//         data: {
//           status: "CANCELLED"
//         }
//       });

//       return;
//     }

//     // If already confirmed, do not subtract held seats.
//     if (reservation.isConfirmed) {
//       return;
//     }

//     // If already released, do not subtract twice.
//     if (reservation.releasedAt) {
//       await this.prisma.booking.update({
//         where: {
//           id: bookingId
//         },
//         data: {
//           status: "CANCELLED"
//         }
//       });

//       return;
//     }

//     await this.prisma.$transaction(async (tx) => {
//       const trip = await tx.trip.findUnique({
//         where: {
//           id: booking.tripId
//         },
//         select: {
//           reservedCount: true
//         }
//       });

//       if (trip) {
//         await tx.trip.update({
//           where: {
//             id: booking.tripId
//           },
//           data: {
//             reservedCount: Math.max(
//               0,
//               trip.reservedCount - reservation.passengerCount
//             )
//           }
//         });
//       }

//       await tx.reservation.update({
//         where: {
//           id: reservation.id
//         },
//         data: {
//           isConfirmed: false,
//           releasedAt: new Date(),
//           expiresAt: new Date()
//         }
//       });

//       await tx.booking.update({
//         where: {
//           id: bookingId
//         },
//         data: {
//           status: "CANCELLED"
//         }
//       });
//     });
//   }










    
//   async verifyAndCompletePayment(paymentId: string, user?: AuthUserPayload) {
//     const now = new Date();

//     const payment = await this.prisma.payment.findUnique({
//       where: {
//         id: paymentId
//       },
//       include: {
//         booking: {
//           include: {
//             ticket: true,
//             fiscalDocuments: true,
//             trip: {
//               include: {
//                 operator: true,
//                 route: true,
//                 bus: true
//               }
//             }
//           }
//         },
//         reservation: true
//       }
//     });

//     if (!payment) {
//       throw new NotFoundException("Payment not found");
//     }

//     if (!payment.providerRef) {
//       throw new BadRequestException("Payment has no provider reference");
//     }

//     if (
//       user &&
//       user.role !== "PLATFORM_ADMIN" &&
//       user.role !== "PASSENGER" &&
//       user.operatorId !== payment.booking.operatorId
//     ) {
//       throw new ForbiddenException("You cannot verify this payment");
//     }

//     if (payment.status === PaymentStatus.SUCCESSFUL && payment.booking.ticket) {
//       return this.formatCompletedPaymentResponse(payment.booking, payment);
//     }

//     if (payment.status === "PENDING" && payment.expiresAt && payment.expiresAt < new Date()) {
//       await this.prisma.payment.update({
//         where: { id: payment.id },
//         data: { status: "FAILED", failedAt: new Date() }
//       });

//       // release seat hold
//       await this.releaseSeatHold(payment.bookingId);

//       throw new BadRequestException("Payment expired");
//     }




    






//     const verification = await this.verifyPayment({
//       providerReference: payment.providerRef
//     });

//     const mappedStatus = this.mapProviderStatus(verification.status);

//     const updatedPayment = await this.prisma.payment.update({
//       where: {
//         id: payment.id
//       },
//       data: {
//         status: mappedStatus,
//         verifiedAt: now,
//         confirmedAt:
//           mappedStatus === PaymentStatus.SUCCESSFUL
//             ? payment.confirmedAt || now
//             : payment.confirmedAt,
//         failedAt:
//           mappedStatus === PaymentStatus.FAILED
//             ? payment.failedAt || now
//             : payment.failedAt,
//         rawResponse: {
//           previous: payment.rawResponse || null,
//           latestVerification: {
//             providerReference: verification.providerReference,
//             status: verification.status,
//             message: verification.message,
//             rawResponse: verification.rawResponse || null
//           }
//         }
//       }
//     });

//     if (mappedStatus === PaymentStatus.PENDING) {
//       return {
//         message: "Payment is still pending",
//         payment: updatedPayment,
//         booking: payment.booking
//       };
//     }

//     if (mappedStatus === PaymentStatus.FAILED) {
//       await this.releaseSeatHold(payment.bookingId);

//       return {
//         message: "Payment failed",
//         payment: updatedPayment,
//         booking: payment.booking
//       };
//     }

//     return this.completeSuccessfulPayment(payment.id);
//   }

//   private async completeSuccessfulPayment(paymentId: string) {
//     const now = new Date();

//     return this.prisma.$transaction(async (tx) => {
//       const payment = await tx.payment.findUnique({
//         where: {
//           id: paymentId
//         },
//         include: {
//           booking: {
//             include: {
//               ticket: true,
//               fiscalDocuments: true,
//               trip: {
//                 include: {
//                   operator: true,
//                   route: true,
//                   bus: true
//                 }
//               }
//             }
//           },
//           reservation: true
//         }
//       });

//       if (!payment) {
//         throw new NotFoundException("Payment not found");
//       }

//       const booking = payment.booking;
//       const fullTrip = booking.trip;
//       const operator = fullTrip.operator;

//       if (booking.ticket) {
//         return this.formatCompletedPaymentResponse(booking, payment);
//       }

//       if (booking.status === BookingStatus.CONFIRMED) {
//         const completedBooking = await tx.booking.findUnique({
//           where: {
//             id: booking.id
//           },
//           include: {
//             ticket: true,
//             fiscalDocuments: true,
//             trip: {
//               include: {
//                 operator: true,
//                 route: true,
//                 bus: true
//               }
//             }
//           }
//         });

//         if (completedBooking?.ticket) {
//           return this.formatCompletedPaymentResponse(completedBooking, payment);
//         }

//         throw new BadRequestException(
//           "Booking is already confirmed but ticket is missing."
//         );
//       }

//       if (booking.status === BookingStatus.CANCELLED) {
//         throw new BadRequestException("Booking has already been cancelled");
//       }

//       if (fullTrip.status !== "OPEN") {
//         throw new BadRequestException("Trip is no longer open");
//       }

//       const ticketNumber = await this.generateUniquePublicNumber(tx);
//       let bookingNumber = booking.bookingNumber;

//       if (!bookingNumber) {
//         bookingNumber = await this.generateUniquePublicNumber(tx);
//       }

//       const ticketRef = this.generateReference("TKT-INT");

//       const qrPayload = JSON.stringify({
//         ticketNumber,
//         bookingNumber,
//         bookingId: booking.id,
//         paymentId: payment.id,
//         passengerCount: booking.passengerCount
//       });

//       const updatedBooking = await tx.booking.update({
//         where: {
//           id: booking.id
//         },
//         data: {
//           bookingNumber,
//           status: BookingStatus.CONFIRMED
//         },
//         include: {
//           trip: {
//             include: {
//               operator: true,
//               route: true,
//               bus: true
//             }
//           },
//           fiscalDocuments: true
//         }
//       });

//       const ticket = await tx.ticket.create({
//         data: {
//           bookingId: booking.id,
//           tripId: fullTrip.id,
//           ticketRef,
//           ticketNumber,
//           qrPayload,
//           status: TicketStatus.VALID
//         }
//       });

//       const lockedTripRows = await tx.$queryRaw<
//         {
//           id: string;
//           capacity: number;
//           reservedCount: number;
//           confirmedCount: number;
//         }[]
//       >`
//         SELECT
//           id,
//           capacity,
//           "reservedCount",
//           "confirmedCount"
//         FROM "Trip"
//         WHERE id = ${fullTrip.id}
//         FOR UPDATE
//       `;

//       const lockedTrip = lockedTripRows[0];

//       if (!lockedTrip) {
//         throw new NotFoundException("Trip not found");
//       }

//       const reservation = payment.reservationId
//         ? await tx.reservation.findUnique({
//             where: {
//               id: payment.reservationId
//             },
//             select: {
//               id: true,
//               isConfirmed: true,
//               releasedAt: true,
//               passengerCount: true
//             }
//           })
//         : null;

//       if (reservation?.isConfirmed) {
//         const alreadyCompletedBooking = await tx.booking.findUnique({
//           where: {
//             id: booking.id
//           },
//           include: {
//             ticket: true,
//             fiscalDocuments: true,
//             trip: {
//               include: {
//                 operator: true,
//                 route: true,
//                 bus: true
//               }
//             }
//           }
//         });

//         if (alreadyCompletedBooking?.ticket) {
//           return this.formatCompletedPaymentResponse(alreadyCompletedBooking, payment);
//         }

//         throw new BadRequestException("Reservation was already confirmed but ticket is missing.");
//       }

//       const newConfirmedCount =
//         lockedTrip.confirmedCount + booking.passengerCount;

//       if (newConfirmedCount > lockedTrip.capacity) {
//         throw new BadRequestException(
//           "Trip capacity exceeded. Cannot confirm this booking."
//         );
//       }

//       const newReservedCount = Math.max(
//         0,
//         lockedTrip.reservedCount - booking.passengerCount
//       );

//       if (payment.reservationId) {
//         await tx.reservation.update({
//           where: {
//             id: payment.reservationId
//           },
//           data: {
//             isConfirmed: true,
//             releasedAt: null
//           }
//         });
//       }

//       await tx.trip.update({
//         where: {
//           id: fullTrip.id
//         },
//         data: {
//           reservedCount: newReservedCount,
//           confirmedCount: newConfirmedCount
//         }
//       });

//       const existingPassengerReceipt = booking.fiscalDocuments.find(
//         (document) =>
//           document.documentType === "OPERATOR_PASSENGER_RECEIPT"
//       );

//       let passengerReceipt = existingPassengerReceipt;

//       if (!passengerReceipt) {
//         const passengerReceiptProviderResult =
//           await this.fiscalService.issueDocument({
//             bookingId: booking.id,
//             operatorId: fullTrip.operatorId,
//             documentType: "OPERATOR_PASSENGER_RECEIPT",
//             sellerName: operator.tradingName,
//             sellerTin: operator.tin,
//             buyerName: booking.passengerName,
//             buyerTin: null,
//             grossAmountRwf: booking.totalAmountRwf,
//             taxCategory: "EXEMPT"
//           });

//         passengerReceipt = await tx.fiscalDocument.create({
//           data: {
//             bookingId: booking.id,
//             operatorId: fullTrip.operatorId,
//             documentType: "OPERATOR_PASSENGER_RECEIPT",
//             status: FiscalDocumentStatus[passengerReceiptProviderResult.status],
//             sellerName: operator.tradingName,
//             sellerTin: operator.tin,
//             buyerName: booking.passengerName,
//             buyerPhone: booking.phoneNumber,
//             buyerTin: null,
//             itemName: `Passenger bus ticket - ${ticket.ticketNumber}`,
//             grossAmountRwf: booking.totalAmountRwf,
//             vatAmountRwf: 0,
//             taxCategory: "EXEMPT",
//             platformCommissionRwf: 0,
//             operatorPayoutRwf: booking.totalAmountRwf,
//             mockInvoiceNumber: passengerReceiptProviderResult.invoiceNumber,
//             verificationCode: passengerReceiptProviderResult.verificationCode,
//             officialReceiptNumber: passengerReceiptProviderResult.invoiceNumber,
//             issuedAt: now,
//             rawRequest: {
//               bookingId: booking.id,
//               operatorId: fullTrip.operatorId,
//               documentType: "OPERATOR_PASSENGER_RECEIPT",
//               ticketNumber: ticket.ticketNumber
//             },
//             rawResponse: passengerReceiptProviderResult
//           }
//         });
//       }

//       const commissionRatePercent = operator.commissionRate
//         ? Number(operator.commissionRate)
//         : 10;

//       const platformCommissionRwf = Math.round(
//         (booking.totalAmountRwf * commissionRatePercent) / 100
//       );

//       const operatorPayoutRwf =
//         booking.totalAmountRwf - platformCommissionRwf;

//       const existingPlatformInvoice = booking.fiscalDocuments.find(
//         (document) =>
//           document.documentType === "PLATFORM_COMMISSION_INVOICE"
//       );

//       if (!existingPlatformInvoice) {
//         const platformInvoiceProviderResult =
//           await this.fiscalService.issueDocument({
//             bookingId: booking.id,
//             operatorId: fullTrip.operatorId,
//             documentType: "PLATFORM_COMMISSION_INVOICE",
//             sellerName: "K-BUS Platform Ltd",
//             sellerTin: "PLATFORM-TIN-TBD",
//             buyerName: operator.legalName,
//             buyerTin: operator.tin,
//             grossAmountRwf: platformCommissionRwf,
//             taxCategory: "VATABLE"
//           });

//         await tx.fiscalDocument.create({
//           data: {
//             bookingId: booking.id,
//             operatorId: operator.id,
//             documentType: "PLATFORM_COMMISSION_INVOICE",
//             status: FiscalDocumentStatus[platformInvoiceProviderResult.status],
//             sellerName: "K-BUS Platform Ltd",
//             sellerTin: "PLATFORM-TIN-TBD",
//             buyerName: operator.legalName,
//             buyerTin: operator.tin,
//             itemName: `Digital ticketing commission - ${ticket.ticketNumber}`,
//             grossAmountRwf: platformCommissionRwf,
//             vatAmountRwf: 0,
//             taxCategory: "VATABLE",
//             platformCommissionRwf,
//             operatorPayoutRwf,
//             mockInvoiceNumber: platformInvoiceProviderResult.invoiceNumber,
//             verificationCode: platformInvoiceProviderResult.verificationCode,
//             officialReceiptNumber: platformInvoiceProviderResult.invoiceNumber,
//             issuedAt: now,
//             rawRequest: {
//               bookingId: booking.id,
//               operatorId: fullTrip.operatorId,
//               documentType: "PLATFORM_COMMISSION_INVOICE",
//               ticketNumber: ticket.ticketNumber
//             },
//             rawResponse: platformInvoiceProviderResult
//           }
//         });
//       }

//       const smsFallbackMessage = [
//         `K-BUS Ticket ${ticket.ticketNumber}`,
//         `Booking ${bookingNumber}`,
//         `${fullTrip.route.origin} to ${fullTrip.route.destination}`,
//         `Departure: ${fullTrip.departureTime.toISOString()}`,
//         `Passengers: ${booking.passengerCount}`,
//         `Amount: ${booking.totalAmountRwf} RWF`,
//         `Show this ticket number to the driver if QR is unavailable.`
//       ].join("\n");

//       await tx.notificationLog.create({
//         data: {
//           channel: "SMS",
//           provider: "MOCK_SMS",
//           recipient: booking.phoneNumber,
//           subject: "K-BUS Ticket",
//           message: smsFallbackMessage,
//           status: "SENT",
//           entityType: "Ticket",
//           entityId: ticket.id,
//           metadata: {
//             bookingId: booking.id,
//             bookingNumber,
//             ticketId: ticket.id,
//             ticketNumber: ticket.ticketNumber,
//             operatorId: fullTrip.operatorId,
//             tripId: fullTrip.id
//           }
//         }
//       });

//       return {
//         message: "Payment verified and ticket issued successfully",
//         booking: updatedBooking,
//         payment,
//         ticket,
//         passengerReceipt: {
//           invoiceNumber:
//             passengerReceipt.officialReceiptNumber ||
//             passengerReceipt.mockInvoiceNumber,
//           officialReceiptNumber: passengerReceipt.officialReceiptNumber,
//           issuedAt: passengerReceipt.issuedAt,
//           sellerName: passengerReceipt.sellerName,
//           amountRwf: passengerReceipt.grossAmountRwf
//         },
//         passengerTicket: {
//           ticketNumber: ticket.ticketNumber,
//           bookingNumber,
//           passengerName: booking.passengerName,
//           phoneNumber: booking.phoneNumber,
//           email: booking.email,
//           passengerCount: booking.passengerCount,
//           totalAmountRwf: booking.totalAmountRwf,
//           qrPayload: ticket.qrPayload,
//           status: ticket.status,
//           route: {
//             origin: fullTrip.route.origin,
//             destination: fullTrip.route.destination,
//             boardingPoint: fullTrip.route.boardingPoint,
//             dropoffPoint: fullTrip.route.dropoffPoint
//           },
//           trip: {
//             departureTime: fullTrip.departureTime,
//             bookingClosesAt: fullTrip.bookingClosesAt,
//             busPlateNumber: fullTrip.bus.plateNumber,
//             busType: fullTrip.bus.busType
//           },
//           operator: {
//             id: fullTrip.operator.id,
//             tradingName: fullTrip.operator.tradingName,
//             legalName: fullTrip.operator.legalName,
//             phoneNumber: fullTrip.operator.phoneNumber
//           },
//           operatorReceipt: {
//             receiptNumber:
//               passengerReceipt.officialReceiptNumber ||
//               passengerReceipt.mockInvoiceNumber,
//             issuedAt: passengerReceipt.issuedAt,
//             sellerName: passengerReceipt.sellerName,
//             amountRwf: passengerReceipt.grossAmountRwf
//           },
//           smsFallback: {
//             phoneNumber: booking.phoneNumber,
//             message: smsFallbackMessage
//           }
//         }
//       };
//     });
//   }

//   private formatCompletedPaymentResponse(booking: any, payment: any) {
//     const ticket = booking.ticket;
//     const fullTrip = booking.trip;

//     return {
//       message: "Payment already completed",
//       booking,
//       payment,
//       ticket
//     };
//   }

//   private mapProviderStatus(status: "PENDING" | "SUCCESSFUL" | "FAILED") {
//     if (status === "SUCCESSFUL") {
//       return PaymentStatus.SUCCESSFUL;
//     }

//     if (status === "FAILED") {
//       return PaymentStatus.FAILED;
//     }

//     return PaymentStatus.PENDING;
//   }

//   private generateReference(prefix: string) {
//     return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
//   }

//   private async generateUniquePublicNumber(tx: any) {
//     for (let attempt = 0; attempt < 50; attempt += 1) {
//       const value = String(Math.floor(10000000 + Math.random() * 90000000));

//       const existingBooking = await tx.booking.findFirst({
//         where: {
//           bookingNumber: value
//         },
//         select: {
//           id: true
//         }
//       });

//       if (existingBooking) {
//         continue;
//       }

//       const existingTicket = await tx.ticket.findFirst({
//         where: {
//           ticketNumber: value
//         },
//         select: {
//           id: true
//         }
//       });

//       if (existingTicket) {
//         continue;
//       }

//       return value;
//     }

//     throw new BadRequestException("Could not generate unique public number.");
//   }
// }




import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import {
  BookingStatus,
  FiscalDocumentStatus,
  PaymentStatus,
  TicketStatus
} from "@prisma/client";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { PrismaService } from "../prisma/prisma.service";
import { FiscalService } from "../fiscal/fiscal.service";
import { createPaymentProvider } from "./providers/payment-provider.factory";
import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProviderName,
  VerifyPaymentInput,
  VerifyPaymentResult
} from "./providers/payment-provider.interface";
import { CreateOperatorPaymentAccountDto } from "./dto/create-operator-payment-account.dto";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class PaymentsService {
  private readonly providerName =
    (process.env.PAYMENT_PROVIDER as PaymentProviderName | undefined) || "MOCK";

  private readonly provider = createPaymentProvider(this.providerName);

  constructor(
    private readonly prisma: PrismaService,
    private readonly fiscalService: FiscalService,
    private readonly audit: AuditService
  ) {}

  initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    const resultPromise = this.provider.initiatePayment(input);

    // Fire-and-forget audit (once result resolves)
    resultPromise.then((result) => {
      this.audit.log({
        actorUserId: null,
        action: "PAYMENT_INITIATED",
        entityType: "Payment",
        entityId: null,
        metadata: {
          bookingId: input.bookingId,
          amountRwf: input.amountRwf,
          provider: this.providerName,
          phoneNumber: input.phoneNumber ?? null
        }
      });
    });

    return resultPromise;
  }

  verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult> {
    const resultPromise = this.provider.verifyPayment(input);

    resultPromise.then((result) => {
      this.audit.log({
        actorUserId: null,
        action: "PAYMENT_VERIFICATION_REQUESTED",
        entityType: "Payment",
        // entityId: result.paymentId ?? null,
        entityId: null,
        metadata: {
          providerReference: input.providerReference,
          status: result.status,
          message: result.message
        }
      });
    });

    return resultPromise;
  }

  getActiveProviderName() {
    return this.provider.name;
  }

  async getPaymentStatus(paymentId: string, user?: AuthUserPayload) {
    const payment = await this.prisma.payment.findUnique({
      where: {
        id: paymentId
      },
      include: {
        booking: {
          include: {
            ticket: true
          }
        }
      }
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    if (
      user &&
      user.role !== "PLATFORM_ADMIN" &&
      user.role !== "PASSENGER" &&
      user.operatorId !== payment.booking.operatorId
    ) {
      throw new ForbiddenException("You cannot view this payment");
    }

    const response = {
      paymentId: payment.id,
      bookingId: payment.bookingId,
      status: payment.status,
      ticketId: payment.booking.ticket?.id || null,
      hasTicket: Boolean(payment.booking.ticket)
    };

    await this.audit.log({
      actorUserId: user?.sub ?? null,
      action: "PAYMENT_STATUS_CHECKED",
      entityType: "Payment",
      entityId: payment.id,
      metadata: {
        bookingId: payment.bookingId,
        status: payment.status,
        hasTicket: response.hasTicket
      }
    });

    return response;
  }

  async findMyOperatorPaymentAccounts(user: AuthUserPayload) {
    if (user.role !== "OPERATOR_ADMIN" && user.role !== "TRIP_STAFF") {
      throw new ForbiddenException("Only operator users can view payment accounts");
    }

    if (!user.operatorId) {
      throw new ForbiddenException("User is not linked to an operator");
    }

    const accounts = await this.prisma.operatorPaymentAccount.findMany({
      where: {
        operatorId: user.operatorId,
        isActive: true
      },
      orderBy: [
        {
          isDefault: "desc"
        },
        {
          createdAt: "desc"
        }
      ]
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "PAYMENT_ACCOUNTS_FETCHED",
      entityType: "OperatorPaymentAccount",
      entityId: null,
      metadata: {
        operatorId: user.operatorId,
        count: accounts.length
      }
    });

    return accounts;
  }

  async createMyOperatorPaymentAccount(
    dto: CreateOperatorPaymentAccountDto,
    user: AuthUserPayload
  ) {
    if (user.role !== "OPERATOR_ADMIN") {
      throw new ForbiddenException("Only operator admins can create payment accounts");
    }

    if (!user.operatorId) {
      throw new ForbiddenException("User is not linked to an operator");
    }

    const createdAccount = await this.prisma.$transaction(async (tx) => {
      if (dto.isDefault) {
        await tx.operatorPaymentAccount.updateMany({
          where: {
            operatorId: user.operatorId ?? undefined,
            isDefault: true
          },
          data: {
            isDefault: false
          }
        });
      }

      if (!user.operatorId) {
        throw new ForbiddenException("Operator account required");
      }

      return tx.operatorPaymentAccount.create({
        data: {
          operatorId: user.operatorId,
          provider: dto.provider,
          accountType: dto.accountType,
          settlementMode: "DIRECT_TO_OPERATOR",
          accountName: dto.accountName || null,
          phoneNumber: dto.phoneNumber || null,
          merchantCode: dto.merchantCode || null,
          bankName: dto.bankName || null,
          bankAccountNo: dto.bankAccountNo || null,
          subMerchantId: dto.subMerchantId || null,
          manualReference: dto.manualReference || null,
          isDefault: dto.isDefault ?? false,
          isVerified: false,
          isActive: true,
          createdByUserId: user.sub
        }
      });
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "PAYMENT_ACCOUNT_CREATED",
      entityType: "OperatorPaymentAccount",
      entityId: createdAccount.id,
      metadata: {
        operatorId: user.operatorId,
        provider: createdAccount.provider,
        accountType: createdAccount.accountType,
        isDefault: createdAccount.isDefault
      }
    });

    return createdAccount;
  }

  async setDefaultOperatorPaymentAccount(id: string, user: AuthUserPayload) {
    if (user.role !== "OPERATOR_ADMIN") {
      throw new ForbiddenException("Only operator admins can update payment accounts");
    }

    if (!user.operatorId) {
      throw new ForbiddenException("User is not linked to an operator");
    }

    const account = await this.prisma.operatorPaymentAccount.findFirst({
      where: {
        id,
        operatorId: user.operatorId,
        isActive: true
      }
    });

    if (!account) {
      throw new NotFoundException("Payment account not found");
    }

    const updatedAccount = await this.prisma.$transaction(async (tx) => {
      await tx.operatorPaymentAccount.updateMany({
        where: {
          operatorId: user.operatorId ?? undefined,
          isDefault: true
        },
        data: {
          isDefault: false
        }
      });

      return tx.operatorPaymentAccount.update({
        where: {
          id
        },
        data: {
          isDefault: true
        }
      });
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "PAYMENT_ACCOUNT_SET_DEFAULT",
      entityType: "OperatorPaymentAccount",
      entityId: updatedAccount.id,
      metadata: {
        operatorId: user.operatorId,
        previousDefaultAccountId: account.id,
        newDefaultAccountId: updatedAccount.id
      }
    });

    return updatedAccount;
  }

  async deactivateOperatorPaymentAccount(id: string, user: AuthUserPayload) {
    if (user.role !== "OPERATOR_ADMIN") {
      throw new ForbiddenException("Only operator admins can remove payment accounts");
    }

    if (!user.operatorId) {
      throw new ForbiddenException("User is not linked to an operator");
    }

    const account = await this.prisma.operatorPaymentAccount.findFirst({
      where: {
        id,
        operatorId: user.operatorId,
        isActive: true
      }
    });

    if (!account) {
      throw new NotFoundException("Payment account not found");
    }

    const updatedAccount = await this.prisma.operatorPaymentAccount.update({
      where: {
        id
      },
      data: {
        isActive: false,
        isDefault: false
      }
    });

    await this.audit.log({
      actorUserId: user.sub,
      action: "PAYMENT_ACCOUNT_DEACTIVATED",
      entityType: "OperatorPaymentAccount",
      entityId: updatedAccount.id,
      metadata: {
        operatorId: user.operatorId,
        provider: updatedAccount.provider,
        accountType: updatedAccount.accountType
      }
    });

    return updatedAccount;
  }

  private async releaseSeatHold(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: {
        id: bookingId
      },
      include: {
        reservation: true,
        trip: true,
        ticket: true,
        payment: true
      }
    });

    if (!booking) return;

    // Do not release seats for a completed booking.
    if (
      booking.status === "CONFIRMED" ||
      booking.ticket ||
      booking.payment?.status === "SUCCESSFUL"
    ) {
      return;
    }

    const reservation = booking.reservation;

    if (!reservation) {
      await this.prisma.booking.update({
        where: {
          id: bookingId
        },
        data: {
          status: "CANCELLED"
        }
      });

      await this.audit.log({
        actorUserId: null,
        action: "SEAT_HOLD_RELEASED",
        entityType: "Booking",
        entityId: bookingId,
        metadata: {
          reason: "No reservation found",
          status: "CANCELLED"
        }
      });

      return;
    }

    // If already confirmed, do not subtract held seats.
    if (reservation.isConfirmed) {
      return;
    }

    // If already released, do not subtract twice.
    if (reservation.releasedAt) {
      await this.prisma.booking.update({
        where: {
          id: bookingId
        },
        data: {
          status: "CANCELLED"
        }
      });

      await this.audit.log({
        actorUserId: null,
        action: "SEAT_HOLD_RELEASED",
        entityType: "Reservation",
        entityId: reservation.id,
        metadata: {
          reason: "Reservation already released",
          bookingId
        }
      });

      return;
    }

    await this.prisma.$transaction(async (tx) => {
      const trip = await tx.trip.findUnique({
        where: {
          id: booking.tripId
        },
        select: {
          reservedCount: true
        }
      });

      if (trip) {
        await tx.trip.update({
          where: {
            id: booking.tripId
          },
          data: {
            reservedCount: Math.max(
              0,
              trip.reservedCount - reservation.passengerCount
            )
          }
        });
      }

      await tx.reservation.update({
        where: {
          id: reservation.id
        },
        data: {
          isConfirmed: false,
          releasedAt: new Date(),
          expiresAt: new Date()
        }
      });

      await tx.booking.update({
        where: {
          id: bookingId
        },
        data: {
          status: "CANCELLED"
        }
      });
    });

    await this.audit.log({
      actorUserId: null,
      action: "SEAT_HOLD_RELEASED",
      entityType: "Reservation",
      entityId: reservation.id,
      metadata: {
        bookingId,
        passengerCount: reservation.passengerCount
      }
    });
  }

  async verifyAndCompletePayment(paymentId: string, user?: AuthUserPayload) {
    const now = new Date();

    const payment = await this.prisma.payment.findUnique({
      where: {
        id: paymentId
      },
      include: {
        booking: {
          include: {
            ticket: true,
            fiscalDocuments: true,
            trip: {
              include: {
                operator: true,
                route: true,
                bus: true
              }
            }
          }
        },
        reservation: true
      }
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    if (!payment.providerRef) {
      throw new BadRequestException("Payment has no provider reference");
    }

    if (
      user &&
      user.role !== "PLATFORM_ADMIN" &&
      user.role !== "PASSENGER" &&
      user.operatorId !== payment.booking.operatorId
    ) {
      throw new ForbiddenException("You cannot verify this payment");
    }

    if (payment.status === PaymentStatus.SUCCESSFUL && payment.booking.ticket) {
      await this.audit.log({
        actorUserId: user?.sub ?? null,
        action: "PAYMENT_COMPLETED",
        entityType: "Payment",
        entityId: payment.id,
        metadata: {
          bookingId: payment.bookingId,
          ticketId: payment.booking.ticket.id,
          status: payment.status
        }
      });

      return this.formatCompletedPaymentResponse(payment.booking, payment);
    }

    if (
      payment.status === "PENDING" &&
      payment.expiresAt &&
      payment.expiresAt < new Date()
    ) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", failedAt: new Date() }
      });

      await this.releaseSeatHold(payment.bookingId);

      await this.audit.log({
        actorUserId: user?.sub ?? null,
        action: "PAYMENT_EXPIRED",
        entityType: "Payment",
        entityId: payment.id,
        metadata: {
          bookingId: payment.bookingId,
          previousStatus: payment.status
        }
      });

      throw new BadRequestException("Payment expired");
    }

    const verification = await this.verifyPayment({
      providerReference: payment.providerRef
    });

    const mappedStatus = this.mapProviderStatus(verification.status);

    const updatedPayment = await this.prisma.payment.update({
      where: {
        id: payment.id
      },
      data: {
        status: mappedStatus,
        verifiedAt: now,
        confirmedAt:
          mappedStatus === PaymentStatus.SUCCESSFUL
            ? payment.confirmedAt || now
            : payment.confirmedAt,
        failedAt:
          mappedStatus === PaymentStatus.FAILED
            ? payment.failedAt || now
            : payment.failedAt,
        rawResponse: {
          previous: payment.rawResponse || null,
          latestVerification: {
            providerReference: verification.providerReference,
            status: verification.status,
            message: verification.message,
            rawResponse: verification.rawResponse || null
          }
        }
      }
    });

    await this.audit.log({
      actorUserId: user?.sub ?? null,
      action: "PAYMENT_VERIFIED",
      entityType: "Payment",
      entityId: payment.id,
      metadata: {
        bookingId: payment.bookingId,
        providerStatus: verification.status,
        mappedStatus
      }
    });

    if (mappedStatus === PaymentStatus.PENDING) {
      await this.audit.log({
        actorUserId: user?.sub ?? null,
        action: "PAYMENT_PENDING",
        entityType: "Payment",
        entityId: payment.id,
        metadata: {
          bookingId: payment.bookingId
        }
      });

      return {
        message: "Payment is still pending",
        payment: updatedPayment,
        booking: payment.booking
      };
    }

    if (mappedStatus === PaymentStatus.FAILED) {
      await this.releaseSeatHold(payment.bookingId);

      await this.audit.log({
        actorUserId: user?.sub ?? null,
        action: "PAYMENT_FAILED",
        entityType: "Payment",
        entityId: payment.id,
        metadata: {
          bookingId: payment.bookingId
        }
      });

      return {
        message: "Payment failed",
        payment: updatedPayment,
        booking: payment.booking
      };
    }

    return this.completeSuccessfulPayment(payment.id);
  }

  private async completeSuccessfulPayment(paymentId: string) {
    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: {
          id: paymentId
        },
        include: {
          booking: {
            include: {
              ticket: true,
              fiscalDocuments: true,
              trip: {
                include: {
                  operator: true,
                  route: true,
                  bus: true
                }
              }
            }
          },
          reservation: true
        }
      });

      if (!payment) {
        throw new NotFoundException("Payment not found");
      }

      const booking = payment.booking;
      const fullTrip = booking.trip;
      const operator = fullTrip.operator;

      if (booking.ticket) {
        await this.audit.log({
          actorUserId: null,
          action: "PAYMENT_COMPLETED",
          entityType: "Payment",
          entityId: payment.id,
          metadata: {
            bookingId: booking.id,
            ticketId: booking.ticket.id
          }
        });

        return this.formatCompletedPaymentResponse(booking, payment);
      }

      if (booking.status === BookingStatus.CONFIRMED) {
        const completedBooking = await tx.booking.findUnique({
          where: {
            id: booking.id
          },
          include: {
            ticket: true,
            fiscalDocuments: true,
            trip: {
              include: {
                operator: true,
                route: true,
                bus: true
              }
            }
          }
        });

        if (completedBooking?.ticket) {
          await this.audit.log({
            actorUserId: null,
            action: "PAYMENT_COMPLETED",
            entityType: "Payment",
            entityId: payment.id,
            metadata: {
              bookingId: booking.id,
              ticketId: completedBooking.ticket.id
            }
          });

          return this.formatCompletedPaymentResponse(completedBooking, payment);
        }

        throw new BadRequestException(
          "Booking is already confirmed but ticket is missing."
        );
      }

      if (booking.status === BookingStatus.CANCELLED) {
        throw new BadRequestException("Booking has already been cancelled");
      }

      if (fullTrip.status !== "OPEN") {
        throw new BadRequestException("Trip is no longer open");
      }

      const ticketNumber = await this.generateUniquePublicNumber(tx);
      let bookingNumber = booking.bookingNumber;

      if (!bookingNumber) {
        bookingNumber = await this.generateUniquePublicNumber(tx);
      }

      const ticketRef = this.generateReference("TKT-INT");

      const qrPayload = JSON.stringify({
        ticketNumber,
        bookingNumber,
        bookingId: booking.id,
        paymentId: payment.id,
        passengerCount: booking.passengerCount
      });

      const updatedBooking = await tx.booking.update({
        where: {
          id: booking.id
        },
        data: {
          bookingNumber,
          status: BookingStatus.CONFIRMED
        },
        include: {
          trip: {
            include: {
              operator: true,
              route: true,
              bus: true
            }
          },
          fiscalDocuments: true
        }
      });

      const ticket = await tx.ticket.create({
        data: {
          bookingId: booking.id,
          tripId: fullTrip.id,
          ticketRef,
          ticketNumber,
          qrPayload,
          status: TicketStatus.VALID
        }
      });

      const lockedTripRows = await tx.$queryRaw<
        {
          id: string;
          capacity: number;
          reservedCount: number;
          confirmedCount: number;
        }[]
      >`
        SELECT
          id,
          capacity,
          "reservedCount",
          "confirmedCount"
        FROM "Trip"
        WHERE id = ${fullTrip.id}
        FOR UPDATE
      `;

      const lockedTrip = lockedTripRows[0];

      if (!lockedTrip) {
        throw new NotFoundException("Trip not found");
      }

      const reservation = payment.reservationId
        ? await tx.reservation.findUnique({
            where: {
              id: payment.reservationId
            },
            select: {
              id: true,
              isConfirmed: true,
              releasedAt: true,
              passengerCount: true
            }
          })
        : null;

      if (reservation?.isConfirmed) {
        const alreadyCompletedBooking = await tx.booking.findUnique({
          where: {
            id: booking.id
          },
          include: {
            ticket: true,
            fiscalDocuments: true,
            trip: {
              include: {
                operator: true,
                route: true,
                bus: true
              }
            }
          }
        });

        if (alreadyCompletedBooking?.ticket) {
          await this.audit.log({
            actorUserId: null,
            action: "PAYMENT_COMPLETED",
            entityType: "Payment",
            entityId: payment.id,
            metadata: {
              bookingId: booking.id,
              ticketId: alreadyCompletedBooking.ticket.id
            }
          });

          return this.formatCompletedPaymentResponse(
            alreadyCompletedBooking,
            payment
          );
        }

        throw new BadRequestException(
          "Reservation was already confirmed but ticket is missing."
        );
      }

      const newConfirmedCount =
        lockedTrip.confirmedCount + booking.passengerCount;

      if (newConfirmedCount > lockedTrip.capacity) {
        throw new BadRequestException(
          "Trip capacity exceeded. Cannot confirm this booking."
        );
      }

      const newReservedCount = Math.max(
        0,
        lockedTrip.reservedCount - booking.passengerCount
      );

      if (payment.reservationId) {
        await tx.reservation.update({
          where: {
            id: payment.reservationId
          },
          data: {
            isConfirmed: true,
            releasedAt: null
          }
        });
      }

      await tx.trip.update({
        where: {
          id: fullTrip.id
        },
        data: {
          reservedCount: newReservedCount,
          confirmedCount: newConfirmedCount
        }
      });

      const existingPassengerReceipt = booking.fiscalDocuments.find(
        (document) =>
          document.documentType === "OPERATOR_PASSENGER_RECEIPT"
      );

      let passengerReceipt = existingPassengerReceipt;

      if (!passengerReceipt) {
        const passengerReceiptProviderResult =
          await this.fiscalService.issueDocument({
            bookingId: booking.id,
            operatorId: fullTrip.operatorId,
            documentType: "OPERATOR_PASSENGER_RECEIPT",
            sellerName: operator.tradingName,
            sellerTin: operator.tin,
            buyerName: booking.passengerName,
            buyerTin: null,
            grossAmountRwf: booking.totalAmountRwf,
            taxCategory: "EXEMPT"
          });

        passengerReceipt = await tx.fiscalDocument.create({
          data: {
            bookingId: booking.id,
            operatorId: fullTrip.operatorId,
            documentType: "OPERATOR_PASSENGER_RECEIPT",
            status:
              FiscalDocumentStatus[passengerReceiptProviderResult.status],
            sellerName: operator.tradingName,
            sellerTin: operator.tin,
            buyerName: booking.passengerName,
            buyerPhone: booking.phoneNumber,
            buyerTin: null,
            itemName: `Passenger bus ticket - ${ticket.ticketNumber}`,
            grossAmountRwf: booking.totalAmountRwf,
            vatAmountRwf: 0,
            taxCategory: "EXEMPT",
            platformCommissionRwf: 0,
            operatorPayoutRwf: booking.totalAmountRwf,
            mockInvoiceNumber: passengerReceiptProviderResult.invoiceNumber,
            verificationCode: passengerReceiptProviderResult.verificationCode,
            officialReceiptNumber:
              passengerReceiptProviderResult.invoiceNumber,
            issuedAt: now,
            rawRequest: {
              bookingId: booking.id,
              operatorId: fullTrip.operatorId,
              documentType: "OPERATOR_PASSENGER_RECEIPT",
              ticketNumber: ticket.ticketNumber
            },
            rawResponse: passengerReceiptProviderResult
          }
        });
      }

      const commissionRatePercent = operator.commissionRate
        ? Number(operator.commissionRate)
        : 10;

      const platformCommissionRwf = Math.round(
        (booking.totalAmountRwf * commissionRatePercent) / 100
      );

      const operatorPayoutRwf =
        booking.totalAmountRwf - platformCommissionRwf;

      const existingPlatformInvoice = booking.fiscalDocuments.find(
        (document) =>
          document.documentType === "PLATFORM_COMMISSION_INVOICE"
      );

      if (!existingPlatformInvoice) {
        const platformInvoiceProviderResult =
          await this.fiscalService.issueDocument({
            bookingId: booking.id,
            operatorId: fullTrip.operatorId,
            documentType: "PLATFORM_COMMISSION_INVOICE",
            sellerName: "K-BUS Platform Ltd",
            sellerTin: "PLATFORM-TIN-TBD",
            buyerName: operator.legalName,
            buyerTin: operator.tin,
            grossAmountRwf: platformCommissionRwf,
            taxCategory: "VATABLE"
          });

        await tx.fiscalDocument.create({
          data: {
            bookingId: booking.id,
            operatorId: operator.id,
            documentType: "PLATFORM_COMMISSION_INVOICE",
            status:
              FiscalDocumentStatus[platformInvoiceProviderResult.status],
            sellerName: "K-BUS Platform Ltd",
            sellerTin: "PLATFORM-TIN-TBD",
            buyerName: operator.legalName,
            buyerTin: operator.tin,
            itemName: `Digital ticketing commission - ${ticket.ticketNumber}`,
            grossAmountRwf: platformCommissionRwf,
            vatAmountRwf: 0,
            taxCategory: "VATABLE",
            platformCommissionRwf,
            operatorPayoutRwf,
            mockInvoiceNumber: platformInvoiceProviderResult.invoiceNumber,
            verificationCode: platformInvoiceProviderResult.verificationCode,
            officialReceiptNumber:
              platformInvoiceProviderResult.invoiceNumber,
            issuedAt: now,
            rawRequest: {
              bookingId: booking.id,
              operatorId: fullTrip.operatorId,
              documentType: "PLATFORM_COMMISSION_INVOICE",
              ticketNumber: ticket.ticketNumber
            },
            rawResponse: platformInvoiceProviderResult
          }
        });
      }

      const smsFallbackMessage = [
        `K-BUS Ticket ${ticket.ticketNumber}`,
        `Booking ${bookingNumber}`,
        `${fullTrip.route.origin} to ${fullTrip.route.destination}`,
        `Departure: ${fullTrip.departureTime.toISOString()}`,
        `Passengers: ${booking.passengerCount}`,
        `Amount: ${booking.totalAmountRwf} RWF`,
        `Show this ticket number to the driver if QR is unavailable.`
      ].join("\n");

      const notification = await tx.notificationLog.create({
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
            bookingNumber,
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            operatorId: fullTrip.operatorId,
            tripId: fullTrip.id
          }
        }
      });

      await this.audit.log({
        actorUserId: null,
        action: "NOTIFICATION_SENT",
        entityType: "Notification",
        entityId: notification.id,
        metadata: {
          channel: "SMS",
          recipient: booking.phoneNumber,
          ticketId: ticket.id,
          bookingId: booking.id
        }
      });

      await this.audit.log({
        actorUserId: null,
        action: "PAYMENT_COMPLETED",
        entityType: "Payment",
        entityId: payment.id,
        metadata: {
          bookingId: booking.id,
          ticketId: ticket.id,
          passengerCount: booking.passengerCount
        }
      });

      await this.audit.log({
        actorUserId: null,
        action: "BOOKING_CONFIRMED_AFTER_PAYMENT",
        entityType: "Booking",
        entityId: booking.id,
        metadata: {
          tripId: fullTrip.id,
          operatorId: fullTrip.operatorId,
          bookingNumber,
          ticketNumber: ticket.ticketNumber
        }
      });

      return {
        message: "Payment verified and ticket issued successfully",
        booking: updatedBooking,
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
        passengerTicket: {
          ticketNumber: ticket.ticketNumber,
          bookingNumber,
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

  private formatCompletedPaymentResponse(booking: any, payment: any) {
    const ticket = booking.ticket;

    return {
      message: "Payment already completed",
      booking,
      payment,
      ticket
    };
  }

  private mapProviderStatus(status: "PENDING" | "SUCCESSFUL" | "FAILED") {
    if (status === "SUCCESSFUL") {
      return PaymentStatus.SUCCESSFUL;
    }

    if (status === "FAILED") {
      return PaymentStatus.FAILED;
    }

    return PaymentStatus.PENDING;
  }

  private generateReference(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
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
