// import { Injectable } from "@nestjs/common";
// import { PrismaService } from "../prisma/prisma.service";

// @Injectable()
// export class AdminSettlementsService {
//   constructor(private readonly prisma: PrismaService) {}

//   async overview() {
//     const operators = await this.prisma.operator.findMany({
//       orderBy: {
//         createdAt: "desc"
//       }
//     });

//     const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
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

//     const byOperator = operators.map((operator) => {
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
//         passengerReceiptCount: operatorPassengerReceipts.length,
//         platformInvoiceCount: operatorPlatformInvoices.length,
//         fiscalDocumentCount: operatorDocs.length
//       };
//     });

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
   * If not provided, the endpoint behaves like before (no date filter).
   */
  async overview(from?: string, to?: string) {
    // Build date filter if both from and to are provided
    let dateFilter: { createdAt?: { gte: Date; lte: Date } } = {};

    if (from !== undefined || to !== undefined) {
      if (!from || !to) {
        throw new BadRequestException("Both 'from' and 'to' query parameters are required when filtering by date.");
      }

      const fromDate = new Date(from);
      const toDate = new Date(to);

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        throw new BadRequestException("Invalid 'from' or 'to' date. Use ISO format: YYYY-MM-DD");
      }

      // make toDate inclusive by setting end-of-day
      toDate.setHours(23, 59, 59, 999);

      console.log("[AdminSettlements] overview filter", {
        from: fromDate.toISOString(),
        to: toDate.toISOString()
      });

      dateFilter = {
        createdAt: {
          gte: fromDate,
          lte: toDate
        }
      };
    } else {
      // No date filter provided — behave as before (return everything)
      console.log("[AdminSettlements] overview called without date filters (returning all fiscal documents)");
    }

    // Fetch operators (we keep this as before)
    const operators = await this.prisma.operator.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });

    // Fetch fiscal documents using the dateFilter to limit results in DB
    const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
      where: {
        // spread dateFilter when present; otherwise empty object => no filtering
        ...dateFilter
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
            passengerCount: true,
            totalAmountRwf: true,
            status: true,
            createdAt: true
          }
        }
      }
    });

    // Now compute the same aggregates but only from the filtered fiscalDocuments
    const passengerReceipts = fiscalDocuments.filter(
      (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
    );

    const platformInvoices = fiscalDocuments.filter(
      (doc) => doc.documentType === "PLATFORM_COMMISSION_INVOICE"
    );

    const totalGrossTicketSalesRwf = passengerReceipts.reduce(
      (total, doc) => total + doc.grossAmountRwf,
      0
    );

    const totalPlatformCommissionRwf = platformInvoices.reduce(
      (total, doc) => total + doc.grossAmountRwf,
      0
    );

    const totalOperatorPayoutRwf =
      totalGrossTicketSalesRwf - totalPlatformCommissionRwf;

    // Map per-operator aggregates from the filtered fiscalDocuments
    const byOperator = operators.map((operator) => {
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
        (total, doc) => total + doc.grossAmountRwf,
        0
      );

      const platformCommissionRwf = operatorPlatformInvoices.reduce(
        (total, doc) => total + doc.grossAmountRwf,
        0
      );

      const operatorPayoutRwf = grossTicketSalesRwf - platformCommissionRwf;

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
        passengerReceiptCount: operatorPassengerReceipts.length,
        platformInvoiceCount: operatorPlatformInvoices.length,
        fiscalDocumentCount: operatorDocs.length
      };
    });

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