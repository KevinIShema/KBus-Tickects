// import { Injectable, NotFoundException } from "@nestjs/common";
// import { PrismaService } from "../prisma/prisma.service";

// @Injectable()
// export class SettlementsService {
//   constructor(private readonly prisma: PrismaService) {}

//   async getOperatorSettlement(operatorId: string) {
//     const operator = await this.prisma.operator.findUnique({
//       where: {
//         id: operatorId
//       }
//     });

//     if (!operator) {
//       throw new NotFoundException("Operator not found");
//     }


//     const [
//       tripCount,
//       confirmedTicketCount,
//       driverCount,
//       tripStaffCount,
//       operatorAdminCount
//     ] = await Promise.all([
//       this.prisma.trip.count({
//         where: {
//           operatorId
//         }
//       }),

//       this.prisma.booking.aggregate({
//         where: {
//           operatorId,
//           status: "CONFIRMED"
//         },
//         _sum: {
//           passengerCount: true
//         }
//       }),

//       this.prisma.user.count({
//         where: {
//           operatorId,
//           role: "DRIVER",
//           isActive: true
//         }
//       }),

//       this.prisma.user.count({
//         where: {
//           operatorId,
//           role: "TRIP_STAFF",
//           isActive: true
//         }
//       }),

//       this.prisma.user.count({
//         where: {
//           operatorId,
//           role: "OPERATOR_ADMIN",
//           isActive: true
//         }
//       })
//     ]);






//     const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
//       where: {
//         operatorId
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
//             phoneNumber: true,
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

//     const grossTicketSalesRwf = passengerReceipts.reduce(
//       (total, doc) => total + doc.grossAmountRwf,
//       0
//     );

//     const platformCommissionRwf = platformInvoices.reduce(
//       (total, doc) => total + doc.grossAmountRwf,
//       0
//     );

//     const operatorPayoutRwf = grossTicketSalesRwf - platformCommissionRwf;

//     return {
//       operator: {
//         id: operator.id,
//         legalName: operator.legalName,
//         tradingName: operator.tradingName,
//         tin: operator.tin,
//         status: operator.status
//       },
//       // summary: {
//       //   grossTicketSalesRwf,
//       //   platformCommissionRwf,
//       //   operatorPayoutRwf,
//       //   passengerReceiptCount: passengerReceipts.length,
//       //   platformInvoiceCount: platformInvoices.length,
//       //   fiscalDocumentCount: fiscalDocuments.length
//       // },


//       summary: {
//         grossTicketSalesRwf,
//         platformCommissionRwf,
//         operatorPayoutRwf,

//         confirmedTicketCount:
//           confirmedTicketCount._sum.passengerCount || 0,

//         tripCount,

//         passengerReceiptCount: passengerReceipts.length,
//         platformInvoiceCount: platformInvoices.length,
//         fiscalDocumentCount: fiscalDocuments.length

        
//       },

//       staff: {
//         driverCount,
//         tripStaffCount,
//         operatorAdminCount
//       },


//       recentDocuments: fiscalDocuments.map((document) => ({
//         id: document.id,
//         operatorId: document.operatorId,
//         operatorName:
//           document.operator?.tradingName || document.operator?.legalName || "N/A",
//         bookingRef: document.booking.bookingRef,
//         passengerName: document.booking.passengerName,
//         documentType: document.documentType,
//         status: document.status,

//         sellerName: document.sellerName,
//         sellerTin: document.sellerTin,
//         buyerName: document.buyerName,
//         buyerTin: document.buyerTin,

//         grossAmountRwf: document.grossAmountRwf,
//         vatAmountRwf: document.vatAmountRwf,
//         taxCategory: document.taxCategory,

//         mockInvoiceNumber: document.mockInvoiceNumber,
//         verificationCode: document.verificationCode,

//         officialReceiptNumber: document.officialReceiptNumber,
//         externalFiscalRef: document.externalFiscalRef,
//         fiscalQrCode: document.fiscalQrCode,
//         verificationUrl: document.verificationUrl,
//         issuedAt: document.issuedAt,
//         failureReason: document.failureReason,

//         rawRequest: document.rawRequest,
//         rawResponse: document.rawResponse,

//         createdAt: document.createdAt,
//         updatedAt: document.updatedAt
//       }))
//     };
//   }
// }




import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SettlementsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Operator Overview (v2)
   * - Financial metrics (from fiscal documents)
   * - Operational metrics (trips + bookings)
   * - Staff metrics (current state, NOT filtered)
   */
  async getOperatorSettlement(operatorId: string) {
    // 1. Validate operator
    const operator = await this.prisma.operator.findUnique({
      where: { id: operatorId }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }

    // 2. Load all fiscal documents for operator (base dataset)
    const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
      where: { operatorId },
      orderBy: { createdAt: "desc" },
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

    // 3. Financial breakdown
    const passengerReceipts = fiscalDocuments.filter(
      (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
    );

    const platformInvoices = fiscalDocuments.filter(
      (doc) => doc.documentType === "PLATFORM_COMMISSION_INVOICE"
    );

    const grossTicketSalesRwf = passengerReceipts.reduce(
      (sum, doc) => sum + doc.grossAmountRwf,
      0
    );

    const platformCommissionRwf = platformInvoices.reduce(
      (sum, doc) => sum + doc.grossAmountRwf,
      0
    );

    const operatorPayoutRwf =
      grossTicketSalesRwf - platformCommissionRwf;

    // 4. Operational metrics (TRIPS + BOOKINGS)
    const [tripCount, confirmedBookingsAgg] = await Promise.all([
      this.prisma.trip.count({
        where: { operatorId }
      }),

      this.prisma.booking.aggregate({
        where: {
          operatorId,
          status: "CONFIRMED"
        },
        _sum: {
          passengerCount: true
        }
      })
    ]);

    const confirmedTicketCount =
      confirmedBookingsAgg._sum.passengerCount || 0;

    // 5. STAFF (CURRENT STATE — NOT FILTERED)
    const [driverCount, tripStaffCount, operatorAdminCount] =
      await Promise.all([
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

    // 6. Return structured overview
    return {
      operator: {
        id: operator.id,
        legalName: operator.legalName,
        tradingName: operator.tradingName,
        tin: operator.tin,
        status: operator.status
      },

      summary: {
        // Financial
        grossTicketSalesRwf,
        platformCommissionRwf,
        operatorPayoutRwf,

        // Operations
        confirmedTicketCount,
        tripCount,

        // Compliance
        passengerReceiptCount: passengerReceipts.length,
        platformInvoiceCount: platformInvoices.length,
        fiscalDocumentCount: fiscalDocuments.length
      },

      staff: {
        driverCount,
        tripStaffCount,
        operatorAdminCount
      },

      recentDocuments: fiscalDocuments.slice(0, 30).map((doc) => ({
        id: doc.id,
        operatorId: doc.operatorId,
        operatorName:
          doc.operator?.tradingName ||
          doc.operator?.legalName ||
          "N/A",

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

        officialReceiptNumber: doc.officialReceiptNumber,
        externalFiscalRef: doc.externalFiscalRef,
        fiscalQrCode: doc.fiscalQrCode,
        verificationUrl: doc.verificationUrl,
        issuedAt: doc.issuedAt,
        failureReason: doc.failureReason,

        rawRequest: doc.rawRequest,
        rawResponse: doc.rawResponse,

        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt
      }))
    };
  }
}