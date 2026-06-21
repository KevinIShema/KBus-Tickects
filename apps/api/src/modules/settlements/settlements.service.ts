import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import {
  BookingStatus,
  PaymentStatus
} from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

type DateOnlyParts = {
  year: number;
  month: number;
  day: number;
  utcDate: Date;
};

type SettlementDateRange = {
  from: string;
  to: string;
  start: Date;
  end: Date;
};

@Injectable()
export class SettlementsService {
  constructor(private readonly prisma: PrismaService) {}

  private parseDateOnly(
    value: string,
    fieldName: string
  ): DateOnlyParts {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
      throw new BadRequestException(
        `${fieldName} must use YYYY-MM-DD format`
      );
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const utcDate = new Date(
      Date.UTC(year, month - 1, day)
    );

    const isValid =
      utcDate.getUTCFullYear() === year &&
      utcDate.getUTCMonth() === month - 1 &&
      utcDate.getUTCDate() === day;

    if (!isValid) {
      throw new BadRequestException(
        `${fieldName} is not a valid date`
      );
    }

    return {
      year,
      month,
      day,
      utcDate
    };
  }

  /**
   * Date inputs are interpreted as Rwanda/Kigali calendar dates.
   *
   * Rwanda is UTC+02:00:
   * 2026-06-01 00:00 Kigali = 2026-05-31 22:00 UTC.
   */
  private getDateRange(
    from?: string,
    to?: string
  ): SettlementDateRange | null {
    if (!from && !to) {
      return null;
    }

    if (!from || !to) {
      throw new BadRequestException(
        "Both from and to dates are required"
      );
    }

    const fromParts = this.parseDateOnly(from, "from");
    const toParts = this.parseDateOnly(to, "to");

    if (
      fromParts.utcDate.getTime() >
      toParts.utcDate.getTime()
    ) {
      throw new BadRequestException(
        "From date cannot be after the to date"
      );
    }

    const kigaliOffsetMilliseconds =
      2 * 60 * 60 * 1000;

    const start = new Date(
      Date.UTC(
        fromParts.year,
        fromParts.month - 1,
        fromParts.day,
        0,
        0,
        0,
        0
      ) - kigaliOffsetMilliseconds
    );

    const end = new Date(
      Date.UTC(
        toParts.year,
        toParts.month - 1,
        toParts.day,
        23,
        59,
        59,
        999
      ) - kigaliOffsetMilliseconds
    );

    return {
      from,
      to,
      start,
      end
    };
  }

  /**
   * Operator settlement overview
   *
   * Filtered by the requested date range:
   * - successful ticket sales
   * - generated commission
   * - operator net earnings
   * - trips
   * - confirmed/used passengers
   * - fiscal documents
   *
   * Not filtered:
   * - current active staff counts
   */
  async getOperatorSettlement(
    operatorId: string,
    from?: string,
    to?: string
  ) {
    const range = this.getDateRange(from, to);

    // 1. Validate operator
    const operator = await this.prisma.operator.findUnique({
      where: {
        id: operatorId
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    const commissionRate = Number(
      operator.commissionRate ?? 10
    );

    if (
      !Number.isFinite(commissionRate) ||
      commissionRate < 0 ||
      commissionRate > 100
    ) {
      throw new BadRequestException(
        "Operator has an invalid commission rate"
      );
    }

    /**
     * Successful-payment date filter.
     *
     * Use confirmedAt when available.
     * Fall back to Payment.createdAt for older successful
     * payments that do not have confirmedAt.
     */
    const successfulPaymentDateFilter = range
      ? {
          OR: [
            {
              confirmedAt: {
                gte: range.start,
                lte: range.end
              }
            },
            {
              confirmedAt: null,
              createdAt: {
                gte: range.start,
                lte: range.end
              }
            }
          ]
        }
      : {};

    /**
     * Fiscal document date filter.
     *
     * Prefer issuedAt where available and fall back to createdAt.
     */
    const fiscalDocumentDateFilter = range
      ? {
          OR: [
            {
              issuedAt: {
                gte: range.start,
                lte: range.end
              }
            },
            {
              issuedAt: null,
              createdAt: {
                gte: range.start,
                lte: range.end
              }
            }
          ]
        }
      : {};

    // 2. Load successful sales for selected period
    const successfulBookings =
      await this.prisma.booking.findMany({
        where: {
          operatorId,

          status: {
            in: [
              BookingStatus.CONFIRMED,
              BookingStatus.USED
            ]
          },

          payment: {
            is: {
              status: PaymentStatus.SUCCESSFUL,
              ...successfulPaymentDateFilter
            }
          }
        },

        select: {
          id: true,
          bookingRef: true,
          passengerCount: true,
          totalAmountRwf: true,
          createdAt: true,

          payment: {
            select: {
              id: true,
              confirmedAt: true,
              createdAt: true
            }
          },

          trip: {
            select: {
              id: true,
              departureTime: true
            }
          }
        },

        orderBy: {
          createdAt: "desc"
        }
      });

    // 3. Financial metrics for selected period
    const grossTicketSalesRwf =
      successfulBookings.reduce(
        (sum, booking) =>
          sum + booking.totalAmountRwf,
        0
      );

    /**
     * Calculate commission per booking and then sum it.
     *
     * This matches the commission-invoice preview and avoids
     * rounding differences between the two pages.
     */
    const platformCommissionRwf =
      successfulBookings.reduce((sum, booking) => {
        const bookingCommission = Math.round(
          (booking.totalAmountRwf * commissionRate) /
            100
        );

        return sum + bookingCommission;
      }, 0);

    const operatorPayoutRwf =
      grossTicketSalesRwf - platformCommissionRwf;

    const confirmedTicketCount =
      successfulBookings.reduce(
        (sum, booking) =>
          sum + booking.passengerCount,
        0
      );

    const successfulBookingCount =
      successfulBookings.length;

    // 4. Trips for selected period
    const tripCount = await this.prisma.trip.count({
      where: {
        operatorId,

        ...(range
          ? {
              departureTime: {
                gte: range.start,
                lte: range.end
              }
            }
          : {})
      }
    });

    // 5. Fiscal documents for selected period
    const fiscalDocuments =
      await this.prisma.fiscalDocument.findMany({
        where: {
          operatorId,
          ...fiscalDocumentDateFilter
        },

        orderBy: {
          createdAt: "desc"
        },

        include: {
          operator: true,

          booking: {
            select: {
              id: true,
              bookingRef: true,
              passengerName: true,
              phoneNumber: true,
              passengerCount: true,
              totalAmountRwf: true,
              status: true,
              createdAt: true
            }
          }
        }
      });

    const passengerReceipts = fiscalDocuments.filter(
      (document) =>
        document.documentType ===
        "OPERATOR_PASSENGER_RECEIPT"
    );

    /**
     * This is the legacy fiscal-document counter.
     *
     * The new K-BUS CommissionInvoice records are loaded
     * independently through:
     * GET /api/operators/me/commission-invoices
     */
    const platformInvoices = fiscalDocuments.filter(
      (document) =>
        document.documentType ===
        "PLATFORM_COMMISSION_INVOICE"
    );

    // 6. Current staff — intentionally not date filtered
    const [
      driverCount,
      tripStaffCount,
      operatorAdminCount
    ] = await Promise.all([
      this.prisma.user.count({
        where: {
          operatorId,
          role: "DRIVER",
          isActive: true
        }
      }),

      this.prisma.user.count({
        where: {
          operatorId,
          role: "TRIP_STAFF",
          isActive: true
        }
      }),

      this.prisma.user.count({
        where: {
          operatorId,
          role: "OPERATOR_ADMIN",
          isActive: true
        }
      })
    ]);

    // 7. Return selected-period settlement information
    return {
      period: range
        ? {
            from: range.from,
            to: range.to,
            start: range.start,
            end: range.end,
            isFiltered: true
          }
        : {
            from: null,
            to: null,
            start: null,
            end: null,
            isFiltered: false
          },

      operator: {
        id: operator.id,
        legalName: operator.legalName,
        tradingName: operator.tradingName,
        tin: operator.tin,
        status: operator.status,
        commissionRate
      },

      summary: {
        // Selected-period financial performance
        grossTicketSalesRwf,
        platformCommissionRwf,
        operatorPayoutRwf,

        // Selected-period operational performance
        successfulBookingCount,
        confirmedTicketCount,
        tripCount,

        // Selected-period fiscal compliance
        passengerReceiptCount:
          passengerReceipts.length,

        platformInvoiceCount:
          platformInvoices.length,

        fiscalDocumentCount:
          fiscalDocuments.length
      },

      staff: {
        driverCount,
        tripStaffCount,
        operatorAdminCount
      },

      recentDocuments: fiscalDocuments
        .slice(0, 30)
        .map((document) => ({
          id: document.id,
          operatorId: document.operatorId,

          operatorName:
            document.operator?.tradingName ||
            document.operator?.legalName ||
            "N/A",

          bookingRef:
            document.booking.bookingRef,

          passengerName:
            document.booking.passengerName,

          documentType:
            document.documentType,

          status:
            document.status,

          sellerName:
            document.sellerName,

          sellerTin:
            document.sellerTin,

          buyerName:
            document.buyerName,

          buyerTin:
            document.buyerTin,

          grossAmountRwf:
            document.grossAmountRwf,

          vatAmountRwf:
            document.vatAmountRwf,

          taxCategory:
            document.taxCategory,

          mockInvoiceNumber:
            document.mockInvoiceNumber,

          verificationCode:
            document.verificationCode,

          officialReceiptNumber:
            document.officialReceiptNumber,

          externalFiscalRef:
            document.externalFiscalRef,

          fiscalQrCode:
            document.fiscalQrCode,

          verificationUrl:
            document.verificationUrl,

          issuedAt:
            document.issuedAt,

          failureReason:
            document.failureReason,

          rawRequest:
            document.rawRequest,

          rawResponse:
            document.rawResponse,

          createdAt:
            document.createdAt,

          updatedAt:
            document.updatedAt
        }))
    };
  }
}