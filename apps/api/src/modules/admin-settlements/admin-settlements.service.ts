

// import { Injectable, BadRequestException } from "@nestjs/common";
// import { PrismaService } from "../prisma/prisma.service";

// @Injectable()
// export class AdminSettlementsService {
//   constructor(private readonly prisma: PrismaService) {}
//   /**
//    * Overview optionally filtered by from/to (ISO date strings, YYYY-MM-DD).
//    * If from/to are provided, they will be applied to fiscalDocument.createdAt.
//    * If not provided, the endpoint behaves like before (no date filter).
//    */
//   async overview(from?: string, to?: string) {
//     // Build date filter if both from and to are provided
//     let dateFilter: { createdAt?: { gte: Date; lte: Date } } = {};

//     if (from !== undefined || to !== undefined) {
//       if (!from || !to) {
//         throw new BadRequestException("Both 'from' and 'to' query parameters are required when filtering by date.");
//       }

//       const fromDate = new Date(from);
//       const toDate = new Date(to);

//       if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
//         throw new BadRequestException("Invalid 'from' or 'to' date. Use ISO format: YYYY-MM-DD");
//       }

//       // make toDate inclusive by setting end-of-day
//       toDate.setHours(23, 59, 59, 999);

//       console.log("[AdminSettlements] overview filter", {
//         from: fromDate.toISOString(),
//         to: toDate.toISOString()
//       });

//       dateFilter = {
//         createdAt: {
//           gte: fromDate,
//           lte: toDate
//         }
//       };
//     } else {
//       // No date filter provided — behave as before (return everything)
//       console.log("[AdminSettlements] overview called without date filters (returning all fiscal documents)");
//     }

//     // Fetch operators (we keep this as before)
//     const operators = await this.prisma.operator.findMany({
//       orderBy: {
//         createdAt: "desc"
//       }
//     });

//     // Fetch fiscal documents using the dateFilter to limit results in DB
//     const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
//       where: {
//         // spread dateFilter when present; otherwise empty object => no filtering
//         ...dateFilter
//       },
//       orderBy: {
//         createdAt: "desc"
//       },
//       include: {
//         operator: true,
//         booking: {
//           select: {
//             id: true,
//             bookingRef: true,
//             passengerName: true,
//             passengerCount: true,
//             totalAmountRwf: true,
//             status: true,
//             createdAt: true
//           }
//         }
//       }
//     });

//     // Now compute the same aggregates but only from the filtered fiscalDocuments
//     const passengerReceipts = fiscalDocuments.filter(
//       (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
//     );

//     const platformInvoices = fiscalDocuments.filter(
//       (doc) => doc.documentType === "PLATFORM_COMMISSION_INVOICE"
//     );

//     const totalGrossTicketSalesRwf = passengerReceipts.reduce(
//       (total, doc) => total + doc.grossAmountRwf,
//       0
//     );

    

//     const totalPlatformCommissionRwf = platformInvoices.reduce(
//       (total, doc) => total + doc.grossAmountRwf,
//       0
//     );

//     const totalOperatorPayoutRwf =
//       totalGrossTicketSalesRwf - totalPlatformCommissionRwf;

//     // Map per-operator aggregates from the filtered fiscalDocuments
//     const byOperator = await Promise.all(


//       operators.map(async (operator) => {




//       const operatorDocs = fiscalDocuments.filter(
//         (doc) => doc.operatorId === operator.id
//       );

//       const operatorPassengerReceipts = operatorDocs.filter(
//         (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
//       );

//       const operatorPlatformInvoices = operatorDocs.filter(
//         (doc) => doc.documentType === "PLATFORM_COMMISSION_INVOICE"
//       );

//       const grossTicketSalesRwf = operatorPassengerReceipts.reduce(
//         (total, doc) => total + doc.grossAmountRwf,
//         0
//       );

//       const platformCommissionRwf = operatorPlatformInvoices.reduce(
//         (total, doc) => total + doc.grossAmountRwf,
//         0
//       );

//       const operatorPayoutRwf = grossTicketSalesRwf - platformCommissionRwf;

//       const tripCount = await this.prisma.trip.count({
//         where: {
//           operatorId: operator.id,

//           ...(dateFilter.createdAt
//             ? {
//                 departureTime: dateFilter.createdAt
//               }
//             : {})
//         }
//       });

//       const confirmedTicketAggregate =
//         await this.prisma.booking.aggregate({
//           where: {
//             status: "CONFIRMED",

//             trip: {
//               operatorId: operator.id
//             },

//             ...(dateFilter.createdAt
//               ? {
//                   createdAt: dateFilter.createdAt
//                 }
//               : {})
//           },

//           _sum: {
//             passengerCount: true
//           }
//         });

//       const confirmedTicketCount =
//         confirmedTicketAggregate._sum.passengerCount || 0;

//       const driverCount =
//         await this.prisma.user.count({
//           where: {
//             operatorId: operator.id,
//             role: "DRIVER",
//             isActive: true
//           }
//         });

//       const tripStaffCount =
//         await this.prisma.user.count({
//           where: {
//             operatorId: operator.id,
//             role: "TRIP_STAFF",
//             isActive: true
//           }
//         });

//       const adminCount =
//         await this.prisma.user.count({
//           where: {
//             operatorId: operator.id,
//             role: "OPERATOR_ADMIN",
//             isActive: true
//           }
//         });


//       return {
//         operator: {
//           id: operator.id,
//           legalName: operator.legalName,
//           tradingName: operator.tradingName,
//           tin: operator.tin,
//           status: operator.status
//         },
//         grossTicketSalesRwf,
//         platformCommissionRwf,
//         operatorPayoutRwf,

//         fiscalDocumentCount: operatorDocs.length,
//         passengerReceiptCount: operatorPassengerReceipts.length,
//         platformInvoiceCount: operatorPlatformInvoices.length,

//         tripCount,
//         confirmedTicketCount,

//         driverCount,
//         tripStaffCount,
//         adminCount
//       };
//     }));

//     return {
//       summary: {
//         operatorCount: operators.length,
//         fiscalDocumentCount: fiscalDocuments.length,
//         passengerReceiptCount: passengerReceipts.length,
//         platformInvoiceCount: platformInvoices.length,
//         totalGrossTicketSalesRwf,
//         totalPlatformCommissionRwf,
//         totalOperatorPayoutRwf
//       },
//       byOperator,
//       recentDocuments: fiscalDocuments.slice(0, 30).map((doc) => ({
//         id: doc.id,
//         operatorId: doc.operatorId,
//         operatorName: doc.operator?.tradingName || "Unknown Operator",
//         bookingRef: doc.booking.bookingRef,
//         passengerName: doc.booking.passengerName,
//         documentType: doc.documentType,
//         status: doc.status,
//         sellerName: doc.sellerName,
//         sellerTin: doc.sellerTin,
//         buyerName: doc.buyerName,
//         buyerTin: doc.buyerTin,
//         grossAmountRwf: doc.grossAmountRwf,
//         vatAmountRwf: doc.vatAmountRwf,
//         taxCategory: doc.taxCategory,
//         mockInvoiceNumber: doc.mockInvoiceNumber,
//         verificationCode: doc.verificationCode,
//         createdAt: doc.createdAt
//       }))
//     };
//   }
// }





import { Injectable, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminSettlementsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Overview optionally filtered by from/to (ISO date strings, YYYY-MM-DD).
   * If from/to are provided, they will be applied to fiscalDocument.createdAt.
   * Trips and bookings will use their own date fields.
   */
  async overview(from?: string, to?: string) {
    let fiscalDocFilter: any = {};
    let tripFilter: any = {};
    let bookingFilter: any = {};

    // -------------------------------
    // 1. VALIDATE DATE FILTERS
    // -------------------------------
    if (from !== undefined || to !== undefined) {
      if (!from || !to) {
        throw new BadRequestException(
          "Both 'from' and 'to' query parameters are required when filtering by date."
        );
      }

      const fromDate = new Date(from);
      const toDate = new Date(to);

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        throw new BadRequestException(
          "Invalid 'from' or 'to' date. Use ISO format: YYYY-MM-DD"
        );
      }

      // Make end date inclusive
      toDate.setHours(23, 59, 59, 999);

      console.log("[AdminSettlements] overview filter", {
        from: fromDate.toISOString(),
        to: toDate.toISOString()
      });

      // Fiscal documents filter
      fiscalDocFilter = {
        createdAt: { gte: fromDate, lte: toDate }
      };

      // Trips filter (departureTime)
      tripFilter = {
        departureTime: { gte: fromDate, lte: toDate }
      };

      // Bookings filter (createdAt)
      bookingFilter = {
        createdAt: { gte: fromDate, lte: toDate }
      };
    }

    // -------------------------------
    // 2. FETCH OPERATORS
    // -------------------------------
    const operators = await this.prisma.operator.findMany({
      orderBy: { createdAt: "desc" }
    });

    // -------------------------------
    // 3. FETCH FISCAL DOCUMENTS
    // -------------------------------
    const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
      where: fiscalDocFilter,
      orderBy: { createdAt: "desc" },
      include: {
        operator: true,
        booking: {
          select: {
            id: true,
            bookingRef: true,
            passengerName: true,
            passengerCount: true,
            totalAmountRwf: true,
            status: true,
            createdAt: true
          }
        }
      }
    });

    // -------------------------------
    // 4. PLATFORM‑WIDE AGGREGATES
    // -------------------------------
    const passengerReceipts = fiscalDocuments.filter(
      (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
    );

    const platformInvoices = fiscalDocuments.filter(
      (doc) => doc.documentType === "PLATFORM_COMMISSION_INVOICE"
    );

    const totalGrossTicketSalesRwf = passengerReceipts.reduce(
      (sum, doc) => sum + doc.grossAmountRwf,
      0
    );

    const totalPlatformCommissionRwf = platformInvoices.reduce(
      (sum, doc) => sum + doc.grossAmountRwf,
      0
    );

    const totalOperatorPayoutRwf =
      totalGrossTicketSalesRwf - totalPlatformCommissionRwf;

    // -------------------------------
    // 5. PER‑OPERATOR AGGREGATES
    // -------------------------------
    const byOperator = await Promise.all(
      operators.map(async (operator) => {
        const operatorDocs = fiscalDocuments.filter(
          (doc) => doc.operatorId === operator.id
        );

        const operatorPassengerReceipts = operatorDocs.filter(
          (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
        );

        const operatorPlatformInvoices = operatorDocs.filter(
          (doc) => doc.documentType === "PLATFORM_COMMISSION_INVOICE"
        );

        const grossTicketSalesRwf = operatorPassengerReceipts.reduce(
          (sum, doc) => sum + doc.grossAmountRwf,
          0
        );

        const platformCommissionRwf = operatorPlatformInvoices.reduce(
          (sum, doc) => sum + doc.grossAmountRwf,
          0
        );

        const operatorPayoutRwf =
          grossTicketSalesRwf - platformCommissionRwf;

        // Trip count (correct filter)
        const tripCount = await this.prisma.trip.count({
          where: {
            operatorId: operator.id,
            ...tripFilter
          }
        });

        // Confirmed ticket count (correct filter)
        const confirmedTicketAggregate =
          await this.prisma.booking.aggregate({
            where: {
              status: "CONFIRMED",
              trip: { operatorId: operator.id },
              ...bookingFilter
            },
            _sum: { passengerCount: true }
          });

        const confirmedTicketCount =
          confirmedTicketAggregate._sum.passengerCount || 0;

        // Staff counts
        const driverCount = await this.prisma.user.count({
          where: {
            operatorId: operator.id,
            role: "DRIVER",
            isActive: true
          }
        });

        const tripStaffCount = await this.prisma.user.count({
          where: {
            operatorId: operator.id,
            role: "TRIP_STAFF",
            isActive: true
          }
        });

        const adminCount = await this.prisma.user.count({
          where: {
            operatorId: operator.id,
            role: "OPERATOR_ADMIN",
            isActive: true
          }
        });

        return {
          operator: {
            id: operator.id,
            legalName: operator.legalName,
            tradingName: operator.tradingName,
            tin: operator.tin,
            status: operator.status
          },
          grossTicketSalesRwf,
          platformCommissionRwf,
          operatorPayoutRwf,

          fiscalDocumentCount: operatorDocs.length,
          passengerReceiptCount: operatorPassengerReceipts.length,
          platformInvoiceCount: operatorPlatformInvoices.length,

          tripCount,
          confirmedTicketCount,

          driverCount,
          tripStaffCount,
          adminCount
        };
      })
    );

    // -------------------------------
    // 6. FINAL RESPONSE
    // -------------------------------
    return {
      summary: {
        operatorCount: operators.length,
        fiscalDocumentCount: fiscalDocuments.length,
        passengerReceiptCount: passengerReceipts.length,
        platformInvoiceCount: platformInvoices.length,
        totalGrossTicketSalesRwf,
        totalPlatformCommissionRwf,
        totalOperatorPayoutRwf
      },
      byOperator,
      recentDocuments: fiscalDocuments.slice(0, 30).map((doc) => ({
        id: doc.id,
        operatorId: doc.operatorId,
        operatorName: doc.operator?.tradingName || "Unknown Operator",
        bookingRef: doc.booking.bookingRef,
        passengerName: doc.booking.passengerName,
        documentType: doc.documentType,
        status: doc.status,
        sellerName: doc.sellerName,
        sellerTin: doc.sellerTin,
        buyerName: doc.buyerName,
        buyerTin: doc.buyerTin,
        grossAmountRwf: doc.grossAmountRwf,
        vatAmountRwf: doc.vatAmountRwf,
        taxCategory: doc.taxCategory,
        mockInvoiceNumber: doc.mockInvoiceNumber,
        verificationCode: doc.verificationCode,
        createdAt: doc.createdAt
      }))
    };
  }
}
