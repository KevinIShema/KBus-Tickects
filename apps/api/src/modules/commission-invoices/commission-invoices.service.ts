import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import {
  BookingStatus,
  CommissionInvoicePeriodType,
  CommissionInvoiceStatus,
  PaymentStatus,
  Prisma,
  TicketStatus
} from "@prisma/client";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { CancelCommissionInvoiceDto } from "./dto/cancel-commission-invoice.dto";
import { IssueCommissionInvoiceDto } from "./dto/issue-commission-invoice.dto";
import { ListCommissionInvoicesQueryDto } from "./dto/list-commission-invoices-query.dto";
import { PreviewCommissionInvoiceDto } from "./dto/preview-commission-invoice.dto";
import { RecordCommissionPaymentDto } from "./dto/record-commission-payment.dto";
import {
  commissionInvoicePdfInclude,
  CommissionInvoicePdfService
} from "./commission-invoice-pdf.service";


type DatabaseClient = PrismaService | Prisma.TransactionClient;

type DateOnlyParts = {
  year: number;
  month: number;
  day: number;
  utcDate: Date;
};

@Injectable()
export class CommissionInvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly invoicePdf: CommissionInvoicePdfService
  ) {}

  private assertPlatformAdmin(actor: AuthUserPayload) {
    if (actor.role !== "PLATFORM_ADMIN") {
      throw new ForbiddenException(
        "Only platform admins can manage commission invoices"
      );
    }
  }

  private assertOperatorAdmin(actor: AuthUserPayload) {
    if (actor.role !== "OPERATOR_ADMIN") {
      throw new ForbiddenException(
        "Only operator admins can view commission invoices"
      );
    }

    if (!actor.operatorId) {
      throw new BadRequestException(
        "Operator admin is not linked to an operator"
      );
    }
  }

  private parseDateOnly(value: string, fieldName: string): DateOnlyParts {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
      throw new BadRequestException(
        `${fieldName} must use YYYY-MM-DD format`
      );
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const utcDate = new Date(Date.UTC(year, month - 1, day));

    const isValid =
      utcDate.getUTCFullYear() === year &&
      utcDate.getUTCMonth() === month - 1 &&
      utcDate.getUTCDate() === day;

    if (!isValid) {
      throw new BadRequestException(`${fieldName} is not a valid date`);
    }

    return {
      year,
      month,
      day,
      utcDate
    };
  }

  /**
   * Rwanda uses UTC+02:00.
   *
   * A selected local day begins at 22:00 UTC on the previous day
   * and ends at 21:59:59.999 UTC on the selected date.
   */
  private getDateRange(
    periodStart: string,
    periodEnd: string,
    periodType: CommissionInvoicePeriodType
  ) {
    const startParts = this.parseDateOnly(periodStart, "periodStart");
    const endParts = this.parseDateOnly(periodEnd, "periodEnd");

    if (startParts.utcDate.getTime() > endParts.utcDate.getTime()) {
      throw new BadRequestException(
        "Invoice period start cannot be after the period end"
      );
    }

    const differenceInDays = Math.round(
      (endParts.utcDate.getTime() - startParts.utcDate.getTime()) /
        86_400_000
    );

    if (
      periodType === CommissionInvoicePeriodType.DAILY &&
      differenceInDays !== 0
    ) {
      throw new BadRequestException(
        "A DAILY invoice must start and end on the same date"
      );
    }

    if (periodType === CommissionInvoicePeriodType.WEEKLY) {
      const startsOnMonday = startParts.utcDate.getUTCDay() === 1;
      const endsOnSunday = endParts.utcDate.getUTCDay() === 0;

      if (
        differenceInDays !== 6 ||
        !startsOnMonday ||
        !endsOnSunday
      ) {
        throw new BadRequestException(
          "A WEEKLY invoice must cover Monday through Sunday"
        );
      }
    }

    if (periodType === CommissionInvoicePeriodType.MONTHLY) {
      const lastDayOfMonth = new Date(
        Date.UTC(startParts.year, startParts.month, 0)
      ).getUTCDate();

      const sameMonth =
        startParts.year === endParts.year &&
        startParts.month === endParts.month;

      if (
        !sameMonth ||
        startParts.day !== 1 ||
        endParts.day !== lastDayOfMonth
      ) {
        throw new BadRequestException(
          "A MONTHLY invoice must cover the complete calendar month"
        );
      }
    }

    const kigaliOffsetMilliseconds = 2 * 60 * 60 * 1000;

    const start = new Date(
      Date.UTC(
        startParts.year,
        startParts.month - 1,
        startParts.day,
        0,
        0,
        0,
        0
      ) - kigaliOffsetMilliseconds
    );

    const end = new Date(
      Date.UTC(
        endParts.year,
        endParts.month - 1,
        endParts.day,
        23,
        59,
        59,
        999
      ) - kigaliOffsetMilliseconds
    );

    return {
      start,
      end
    };
  }

  private getDueDate(value: string) {
    const parts = this.parseDateOnly(value, "dueDate");
    const kigaliOffsetMilliseconds = 2 * 60 * 60 * 1000;

    return new Date(
      Date.UTC(
        parts.year,
        parts.month - 1,
        parts.day,
        23,
        59,
        59,
        999
      ) - kigaliOffsetMilliseconds
    );
  }

  private async calculatePreview(
    database: DatabaseClient,
    dto: PreviewCommissionInvoiceDto
  ) {
    const { start, end } = this.getDateRange(
      dto.periodStart,
      dto.periodEnd,
      dto.periodType
    );

    const operator = await database.operator.findUnique({
      where: {
        id: dto.operatorId
      },
      select: {
        id: true,
        legalName: true,
        tradingName: true,
        tin: true,
        phoneNumber: true,
        email: true,
        status: true,
        commissionRate: true
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    if (operator.status !== "APPROVED") {
      throw new BadRequestException(
        `Cannot issue a commission invoice to an operator with status ${operator.status}`
      );
    }

    const commissionRate = Number(operator.commissionRate ?? 10);

    if (
      !Number.isFinite(commissionRate) ||
      commissionRate <= 0 ||
      commissionRate > 100
    ) {
      throw new BadRequestException(
        "Operator has an invalid commission rate"
      );
    }

    /*
     * These are possible sales for the selected period.
     *
     * No invoice is created here.
     * Ticket creation itself never creates a commission invoice.
     */
    const candidateBookings = await database.booking.findMany({
      where: {
        operatorId: operator.id,

        status: {
          in: [
            BookingStatus.CONFIRMED,
            BookingStatus.USED
          ]
        },

        payment: {
          is: {
            status: PaymentStatus.SUCCESSFUL,

            OR: [
              {
                confirmedAt: {
                  gte: start,
                  lte: end
                }
              },
              {
                confirmedAt: null,
                createdAt: {
                  gte: start,
                  lte: end
                }
              }
            ]
          }
        },

        ticket: {
          is: {
            status: {
              in: [
                TicketStatus.VALID,
                TicketStatus.USED
              ]
            }
          }
        }
      },

      include: {
        payment: true,
        ticket: true,

        trip: {
          include: {
            route: true,
            bus: true
          }
        }
      },

      orderBy: {
        createdAt: "asc"
      }
    });

    const paymentIds = candidateBookings
      .map((booking) => booking.payment?.id)
      .filter((value): value is string => Boolean(value));

    /*
     * A payment already included in a non-cancelled invoice cannot
     * be included in another invoice.
     */
    const existingInvoiceLines =
      paymentIds.length === 0
        ? []
        : await database.commissionInvoiceLine.findMany({
            where: {
              paymentId: {
                in: paymentIds
              },

              invoice: {
                is: {
                  status: {
                    not: CommissionInvoiceStatus.CANCELLED
                  }
                }
              }
            },

            select: {
              paymentId: true
            }
          });

    const alreadyInvoicedPaymentIds = new Set(
      existingInvoiceLines
        .map((line) => line.paymentId)
        .filter((value): value is string => Boolean(value))
    );

    const eligibleBookings = candidateBookings.filter((booking) => {
      if (!booking.payment) {
        return false;
      }

      return !alreadyInvoicedPaymentIds.has(booking.payment.id);
    });

    const invoiceLines = eligibleBookings.map((booking) => {
      if (!booking.payment || !booking.ticket) {
        throw new BadRequestException(
          `Booking ${booking.id} is missing its successful payment or ticket`
        );
      }

      const fareAmountRwf = booking.totalAmountRwf;

      const commissionAmountRwf = Math.round(
        (fareAmountRwf * commissionRate) / 100
      );

      return {
        bookingId: booking.id,
        ticketId: booking.ticket.id,
        paymentId: booking.payment.id,
        tripId: booking.tripId,

        bookingRef: booking.bookingRef,
        ticketNumber:
          booking.ticket.ticketNumber || booking.ticket.ticketRef,

        passengerCount: booking.passengerCount,

        fareAmountRwf,
        commissionAmountRwf,

        route:
          `${booking.trip.route.origin} → ` +
          `${booking.trip.route.destination}`,

        departureTime: booking.trip.departureTime,
        busPlateNumber: booking.trip.bus.plateNumber,
        priceRwf: booking.trip.priceRwf
      };
    });

    const grossSalesRwf = invoiceLines.reduce(
      (total, line) => total + line.fareAmountRwf,
      0
    );

    const commissionAmountRwf = invoiceLines.reduce(
      (total, line) => total + line.commissionAmountRwf,
      0
    );

    const passengerCount = invoiceLines.reduce(
      (total, line) => total + line.passengerCount,
      0
    );

    const tripBreakdown = new Map<
      string,
      {
        tripId: string;
        route: string;
        departureTime: Date;
        busPlateNumber: string;
        ticketCount: number;
        passengerCount: number;
        priceRwf: number;
        grossSalesRwf: number;
        commissionAmountRwf: number;
        operatorNetRwf: number;
      }
    >();

    for (const line of invoiceLines) {
      const existingTrip = tripBreakdown.get(line.tripId);

      if (existingTrip) {
        existingTrip.ticketCount += 1;
        existingTrip.passengerCount += line.passengerCount;
        existingTrip.grossSalesRwf += line.fareAmountRwf;
        existingTrip.commissionAmountRwf +=
          line.commissionAmountRwf;
        existingTrip.operatorNetRwf +=
          line.fareAmountRwf - line.commissionAmountRwf;

        continue;
      }

      tripBreakdown.set(line.tripId, {
        tripId: line.tripId,
        route: line.route,
        departureTime: line.departureTime,
        busPlateNumber: line.busPlateNumber,
        ticketCount: 1,
        passengerCount: line.passengerCount,
        priceRwf: line.priceRwf,
        grossSalesRwf: line.fareAmountRwf,
        commissionAmountRwf: line.commissionAmountRwf,
        operatorNetRwf:
          line.fareAmountRwf - line.commissionAmountRwf
      });
    }

    return {
      operator,

      periodType: dto.periodType,
      periodStart: start,
      periodEnd: end,

      tripCount: tripBreakdown.size,
      bookingCount: invoiceLines.length,
      ticketCount: invoiceLines.length,
      passengerCount,

      grossSalesRwf,

      /*
       * Fully refunded bookings and payments are excluded above.
       * Partial refunds can be added later using the Refund model.
       */
      refundedSalesRwf: 0,
      refundedTicketCount: 0,
      netSalesRwf: grossSalesRwf,

      commissionRate,
      commissionAmountRwf,
      operatorNetRwf:
        grossSalesRwf - commissionAmountRwf,

      candidateSaleCount: candidateBookings.length,
      eligibleSaleCount: invoiceLines.length,

      excludedAlreadyInvoicedCount:
        candidateBookings.length - invoiceLines.length,

      tripBreakdown: Array.from(tripBreakdown.values()),
      invoiceLines
    };
  }

  async preview(
    dto: PreviewCommissionInvoiceDto,
    actor: AuthUserPayload
  ) {
    this.assertPlatformAdmin(actor);

    const preview = await this.calculatePreview(
      this.prisma,
      dto
    );

    return {
      operator: preview.operator,

      periodType: preview.periodType,
      periodStart: preview.periodStart,
      periodEnd: preview.periodEnd,

      tripCount: preview.tripCount,
      bookingCount: preview.bookingCount,
      ticketCount: preview.ticketCount,
      passengerCount: preview.passengerCount,

      grossSalesRwf: preview.grossSalesRwf,
      refundedSalesRwf: preview.refundedSalesRwf,
      netSalesRwf: preview.netSalesRwf,

      commissionRate: preview.commissionRate,
      commissionAmountRwf:
        preview.commissionAmountRwf,
      operatorNetRwf: preview.operatorNetRwf,

      candidateSaleCount: preview.candidateSaleCount,
      eligibleSaleCount: preview.eligibleSaleCount,

      excludedAlreadyInvoicedCount:
        preview.excludedAlreadyInvoicedCount,

      tripBreakdown: preview.tripBreakdown
    };
  }

  private async createInvoiceNumber(
    transaction: Prisma.TransactionClient
  ) {
    const year = new Date().getFullYear();
    const scope = `COMMISSION_INVOICE_${year}`;

    const counter = await transaction.publicCounter.upsert({
      where: {
        scope
      },

      create: {
        scope,
        value: 1
      },

      update: {
        value: {
          increment: 1
        }
      }
    });

    return `KBC-${year}-${String(counter.value).padStart(4, "0")}`;
  }

  async issue(
    dto: IssueCommissionInvoiceDto,
    actor: AuthUserPayload
  ) {
    this.assertPlatformAdmin(actor);

    const dueDate = this.getDueDate(dto.dueDate);

    if (dueDate <= new Date()) {
      throw new BadRequestException(
        "Invoice due date must be in the future"
      );
    }

    const invoice = await this.prisma.$transaction(
      async (transaction) => {
        /*
         * Recalculate inside the transaction.
         *
         * Never trust the earlier preview values because new payments,
         * cancellations or refunds may have happened since preview.
         */
        const preview = await this.calculatePreview(
          transaction,
          dto
        );

        if (preview.invoiceLines.length === 0) {
          throw new BadRequestException(
            "No uninvoiced successful ticket sales were found for this period"
          );
        }

        const invoiceNumber =
          await this.createInvoiceNumber(transaction);

        const createdInvoice =
          await transaction.commissionInvoice.create({
            data: {
              operatorId: preview.operator.id,
              invoiceNumber,

              periodType: preview.periodType,
              periodStart: preview.periodStart,
              periodEnd: preview.periodEnd,
              dueDate,

              grossSalesRwf: preview.grossSalesRwf,
              refundedSalesRwf:
                preview.refundedSalesRwf,
              netSalesRwf: preview.netSalesRwf,

              ticketCount: preview.ticketCount,
              refundedTicketCount:
                preview.refundedTicketCount,

              commissionRate: new Prisma.Decimal(
                preview.commissionRate
              ),

              commissionAmountRwf:
                preview.commissionAmountRwf,

              amountPaidRwf: 0,
              outstandingAmountRwf:
                preview.commissionAmountRwf,

              status: CommissionInvoiceStatus.ISSUED,
              notes: dto.notes || null,
              issuedAt: new Date(),

              lines: {
                create: preview.invoiceLines.map((line) => ({
                  bookingId: line.bookingId,
                  ticketId: line.ticketId,
                  paymentId: line.paymentId,

                  fareAmountRwf: line.fareAmountRwf,

                  commissionRate: new Prisma.Decimal(
                    preview.commissionRate
                  ),

                  commissionAmountRwf:
                    line.commissionAmountRwf,

                  isRefunded: false
                }))
              }
            },

            include: {
              operator: true,
              lines: true,
              payments: true
            }
          });

        /*
         * Platform delivery is always created.
         *
         * The operator sees the invoice by loading their own invoice list.
         */
        await transaction.notificationLog.create({
          data: {
            channel: "IN_APP",
            provider: "KBUS_PLATFORM",
            recipient: createdInvoice.operatorId,

            subject:
              `Commission invoice ${createdInvoice.invoiceNumber}`,

            message:
              `K-BUS issued commission invoice ` +
              `${createdInvoice.invoiceNumber}. ` +
              `Amount due: ` +
              `${createdInvoice.outstandingAmountRwf.toLocaleString()} RWF.`,

            status: "SENT",
            entityType: "CommissionInvoice",
            entityId: createdInvoice.id,

            metadata: {
              operatorId: createdInvoice.operatorId,
              invoiceNumber:
                createdInvoice.invoiceNumber,
              dueDate:
                createdInvoice.dueDate?.toISOString() || null
            }
          }
        });

        /*
         * This queues email delivery.
         *
         * It does not send an email by itself. Your email service will later
         * process EMAIL notification logs with status PENDING.
         */
        if (
          dto.sendEmail &&
          createdInvoice.operator.email
        ) {
          await transaction.notificationLog.create({
            data: {
              channel: "EMAIL",
              provider: "PENDING_EMAIL_PROVIDER",
              recipient: createdInvoice.operator.email,

              subject:
                `K-BUS commission invoice ${createdInvoice.invoiceNumber}`,

              message:
                `Commission invoice ` +
                `${createdInvoice.invoiceNumber} has been issued. ` +
                `Amount due: ` +
                `${createdInvoice.outstandingAmountRwf.toLocaleString()} RWF.`,

              status: "PENDING",
              entityType: "CommissionInvoice",
              entityId: createdInvoice.id,

              metadata: {
                operatorId:
                  createdInvoice.operatorId,
                invoiceNumber:
                  createdInvoice.invoiceNumber,
                attachPdf: true
              }
            }
          });
        }

        return createdInvoice;
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.Serializable
      }
    );

    await this.audit.log({
      actorUserId: actor.sub,
      action: "COMMISSION_INVOICE_ISSUED",
      entityType: "CommissionInvoice",
      entityId: invoice.id,

      metadata: {
        invoiceNumber: invoice.invoiceNumber,
        operatorId: invoice.operatorId,
        operatorName: invoice.operator.tradingName,

        periodType: invoice.periodType,
        periodStart: invoice.periodStart,
        periodEnd: invoice.periodEnd,

        grossSalesRwf: invoice.grossSalesRwf,

        commissionRate:
          invoice.commissionRate.toString(),

        commissionAmountRwf:
          invoice.commissionAmountRwf,

        dueDate: invoice.dueDate,

        sendEmail: Boolean(dto.sendEmail)
      }
    });

    return invoice;
  }

  private async updateOverdueInvoices() {
    await this.prisma.commissionInvoice.updateMany({
      where: {
        status: {
          in: [
            CommissionInvoiceStatus.ISSUED,
            CommissionInvoiceStatus.SENT,
            CommissionInvoiceStatus.PARTIALLY_PAID
          ]
        },

        outstandingAmountRwf: {
          gt: 0
        },

        dueDate: {
          lt: new Date()
        }
      },

      data: {
        status: CommissionInvoiceStatus.OVERDUE
      }
    });
  }

  async listAdmin(
    actor: AuthUserPayload,
    query: ListCommissionInvoicesQueryDto
  ) {
    this.assertPlatformAdmin(actor);
    await this.updateOverdueInvoices();

    if (
      (query.from && !query.to) ||
      (!query.from && query.to)
    ) {
      throw new BadRequestException(
        "Both from and to are required when filtering by date"
      );
    }

    const selectedRange =
      query.from && query.to
        ? this.getDateRange(
            query.from,
            query.to,
            CommissionInvoicePeriodType.CUSTOM
          )
        : null;

    const invoices =
      await this.prisma.commissionInvoice.findMany({
        where: {
          ...(query.operatorId
            ? {
                operatorId: query.operatorId
              }
            : {}),

          ...(query.status
            ? {
                status: query.status
              }
            : {}),

          ...(selectedRange
            ? {
                periodStart: {
                  lte: selectedRange.end
                },

                periodEnd: {
                  gte: selectedRange.start
                }
              }
            : {})
        },

        include: {
          operator: {
            select: {
              id: true,
              legalName: true,
              tradingName: true,
              tin: true,
              phoneNumber: true,
              email: true
            }
          },

          payments: {
            orderBy: {
              receivedAt: "desc"
            }
          },

          _count: {
            select: {
              lines: true
            }
          }
        },

        orderBy: {
          createdAt: "desc"
        }
      });

    const summary = invoices.reduce(
      (totals, invoice) => {
        totals.invoiceCount += 1;

        totals.totalCommissionRwf +=
          invoice.commissionAmountRwf;

        totals.totalCollectedRwf +=
          invoice.amountPaidRwf;

        totals.totalOutstandingRwf +=
          invoice.outstandingAmountRwf;

        if (
          invoice.status ===
          CommissionInvoiceStatus.OVERDUE
        ) {
          totals.overdueCount += 1;
        }

        return totals;
      },

      {
        invoiceCount: 0,
        overdueCount: 0,
        totalCommissionRwf: 0,
        totalCollectedRwf: 0,
        totalOutstandingRwf: 0
      }
    );

    return {
      summary,
      invoices
    };
  }

  async findAdminInvoice(
    invoiceId: string,
    actor: AuthUserPayload
  ) {
    this.assertPlatformAdmin(actor);
    await this.updateOverdueInvoices();

    const invoice =
      await this.prisma.commissionInvoice.findUnique({
        where: {
          id: invoiceId
        },

        include: {
          operator: true,

          payments: {
            orderBy: {
              receivedAt: "desc"
            },

            include: {
              recordedByUser: {
                select: {
                  id: true,
                  fullName: true,
                  email: true
                }
              }
            }
          },

          lines: {
            orderBy: {
              createdAt: "asc"
            },

            include: {
              booking: {
                include: {
                  trip: {
                    include: {
                      route: true,
                      bus: true
                    }
                  }
                }
              },

              ticket: true,
              payment: true
            }
          }
        }
      });

    if (!invoice) {
      throw new NotFoundException(
        "Commission invoice not found"
      );
    }

    return invoice;
  }

  async listMine(actor: AuthUserPayload) {
    this.assertOperatorAdmin(actor);
    await this.updateOverdueInvoices();

    return this.prisma.commissionInvoice.findMany({
      where: {
        operatorId: actor.operatorId!,

        status: {
          notIn: [
            CommissionInvoiceStatus.DRAFT,
            CommissionInvoiceStatus.CANCELLED
          ]
        }
      },

      include: {
        payments: {
          orderBy: {
            receivedAt: "desc"
          }
        },

        _count: {
          select: {
            lines: true
          }
        }
      },

      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async findMine(
    invoiceId: string,
    actor: AuthUserPayload
  ) {
    this.assertOperatorAdmin(actor);
    await this.updateOverdueInvoices();

    const invoice =
      await this.prisma.commissionInvoice.findFirst({
        where: {
          id: invoiceId,
          operatorId: actor.operatorId!,

          status: {
            notIn: [
              CommissionInvoiceStatus.DRAFT,
              CommissionInvoiceStatus.CANCELLED
            ]
          }
        },

        include: {
          operator: true,

          payments: {
            orderBy: {
              receivedAt: "desc"
            }
          },

          lines: {
            orderBy: {
              createdAt: "asc"
            },

            include: {
              booking: {
                include: {
                  trip: {
                    include: {
                      route: true,
                      bus: true
                    }
                  }
                }
              },

              ticket: true,
              payment: true
            }
          }
        }
      });

    if (!invoice) {
      throw new NotFoundException(
        "Commission invoice not found for this operator"
      );
    }

    return invoice;
  }

  async recordPayment(
    invoiceId: string,
    dto: RecordCommissionPaymentDto,
    actor: AuthUserPayload
  ) {
    this.assertPlatformAdmin(actor);

    const result = await this.prisma.$transaction(
      async (transaction) => {
        const invoice =
          await transaction.commissionInvoice.findUnique({
            where: {
              id: invoiceId
            }
          });

        if (!invoice) {
          throw new NotFoundException(
            "Commission invoice not found"
          );
        }

        if (
          ([
            "DRAFT", 
            "PAID", 
            "CANCELLED"
           ] as CommissionInvoiceStatus[]).includes(invoice.status)
        ){
            throw new BadRequestException(
              `Cannot record payment for an invoice with status ${invoice.status}`
            );
        }

        if (
          dto.amountRwf >
          invoice.outstandingAmountRwf
        ) {
          throw new BadRequestException(
            `Payment exceeds the outstanding balance of ` +
              `${invoice.outstandingAmountRwf} RWF`
          );
        }

        const newAmountPaid =
          invoice.amountPaidRwf + dto.amountRwf;

        const newOutstanding =
          invoice.commissionAmountRwf -
          newAmountPaid;

        const fullyPaid = newOutstanding === 0;

        const stillOverdue =
          !fullyPaid &&
          Boolean(
            invoice.dueDate &&
              invoice.dueDate < new Date()
          );

        const payment =
          await transaction.commissionPayment.create({
            data: {
              invoiceId: invoice.id,
              amountRwf: dto.amountRwf,
              method: dto.method,
              reference: dto.reference || null,
              notes: dto.notes || null,

              receivedAt: dto.receivedAt
                ? new Date(dto.receivedAt)
                : new Date(),

              recordedByUserId: actor.sub
            }
          });

        const updatedInvoice =
          await transaction.commissionInvoice.update({
            where: {
              id: invoice.id
            },

            data: {
              amountPaidRwf: newAmountPaid,
              outstandingAmountRwf: newOutstanding,

              status: fullyPaid
                ? CommissionInvoiceStatus.PAID
                : stillOverdue
                  ? CommissionInvoiceStatus.OVERDUE
                  : CommissionInvoiceStatus.PARTIALLY_PAID,

              paidAt: fullyPaid ? new Date() : null
            },

            include: {
              operator: true,
              payments: true
            }
          });

        return {
          payment,
          invoice: updatedInvoice
        };
      }
    );

    await this.audit.log({
      actorUserId: actor.sub,

      action:
        result.invoice.status ===
        CommissionInvoiceStatus.PAID
          ? "COMMISSION_INVOICE_PAID"
          : "COMMISSION_INVOICE_PAYMENT_RECORDED",

      entityType: "CommissionInvoice",
      entityId: result.invoice.id,

      metadata: {
        invoiceNumber:
          result.invoice.invoiceNumber,

        operatorId:
          result.invoice.operatorId,

        amountReceivedRwf: dto.amountRwf,

        totalAmountPaidRwf:
          result.invoice.amountPaidRwf,

        outstandingAmountRwf:
          result.invoice.outstandingAmountRwf,

        paymentMethod: dto.method,
        reference: dto.reference || null
      }
    });

    return result;
  }

  async cancelInvoice(
    invoiceId: string,
    dto: CancelCommissionInvoiceDto,
    actor: AuthUserPayload
  ) {
    this.assertPlatformAdmin(actor);

    const existing =
      await this.prisma.commissionInvoice.findUnique({
        where: {
          id: invoiceId
        }
      });

    if (!existing) {
      throw new NotFoundException(
        "Commission invoice not found"
      );
    }

    if (
      existing.status ===
      CommissionInvoiceStatus.CANCELLED
    ) {
      throw new BadRequestException(
        "Commission invoice is already cancelled"
      );
    }

    if (
      existing.status === CommissionInvoiceStatus.PAID ||
      existing.amountPaidRwf > 0
    ) {
      throw new BadRequestException(
        "An invoice with recorded payments cannot be cancelled"
      );
    }

    const updated =
      await this.prisma.commissionInvoice.update({
        where: {
          id: invoiceId
        },

        data: {
          status: CommissionInvoiceStatus.CANCELLED,

          notes: existing.notes
            ? `${existing.notes}\nCancelled: ${dto.reason}`
            : `Cancelled: ${dto.reason}`
        }
      });

    await this.audit.log({
      actorUserId: actor.sub,
      action: "COMMISSION_INVOICE_CANCELLED",
      entityType: "CommissionInvoice",
      entityId: updated.id,

      metadata: {
        invoiceNumber: updated.invoiceNumber,
        operatorId: updated.operatorId,
        reason: dto.reason
      }
    });

    return updated;
  }


  private async findInvoiceForPdf(invoiceId: string, operatorId?: string) {
    const invoice = await this.prisma.commissionInvoice.findFirst({
      where: {
        id: invoiceId,
        ...(operatorId ? {
          operatorId,
          status: {
            notIn: [
              CommissionInvoiceStatus.DRAFT,
              CommissionInvoiceStatus.CANCELLED
            ]
          }
        } : {})
      },
      include: commissionInvoicePdfInclude
    });

    if (!invoice) {
        throw new NotFoundException("Commission invoice not found");
    }
    return invoice;
   }

   async generateAdminInvoicePdf(invoiceId: string, actor: AuthUserPayload) {
        this.assertPlatformAdmin(actor);
        await this.updateOverdueInvoices();
        const invoice = await this.findInvoiceForPdf(invoiceId);
        return this.invoicePdf.generate(invoice);
    }

   async generateMyInvoicePdf(invoiceId: string, actor: AuthUserPayload) {
        this.assertOperatorAdmin(actor);
        await this.updateOverdueInvoices();
        const invoice = await this.findInvoiceForPdf(invoiceId, actor.operatorId!);
        return this.invoicePdf.generate(invoice);
    }
}



