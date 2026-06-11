import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SettlementsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOperatorSettlement(operatorId: string) {
    const operator = await this.prisma.operator.findUnique({
      where: {
        id: operatorId
      }
    });

    if (!operator) {
      throw new NotFoundException("Operator not found");
    }


    const [
      tripCount,
      confirmedTicketCount,
      driverCount,
      tripStaffCount,
      operatorAdminCount
    ] = await Promise.all([
      this.prisma.trip.count({
        where: {
          operatorId
        }
      }),

      this.prisma.booking.aggregate({
        where: {
          operatorId,
          status: "CONFIRMED"
        },
        _sum: {
          passengerCount: true
        }
      }),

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






    const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
      where: {
        operatorId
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
      (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
    );

    const platformInvoices = fiscalDocuments.filter(
      (doc) => doc.documentType === "PLATFORM_COMMISSION_INVOICE"
    );

    const grossTicketSalesRwf = passengerReceipts.reduce(
      (total, doc) => total + doc.grossAmountRwf,
      0
    );

    const platformCommissionRwf = platformInvoices.reduce(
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
      // summary: {
      //   grossTicketSalesRwf,
      //   platformCommissionRwf,
      //   operatorPayoutRwf,
      //   passengerReceiptCount: passengerReceipts.length,
      //   platformInvoiceCount: platformInvoices.length,
      //   fiscalDocumentCount: fiscalDocuments.length
      // },


      summary: {
        grossTicketSalesRwf,
        platformCommissionRwf,
        operatorPayoutRwf,

        confirmedTicketCount:
          confirmedTicketCount._sum.passengerCount || 0,

        tripCount,

        passengerReceiptCount: passengerReceipts.length,
        platformInvoiceCount: platformInvoices.length,
        fiscalDocumentCount: fiscalDocuments.length

        
      },

      staff: {
        driverCount,
        tripStaffCount,
        operatorAdminCount
      },


      recentDocuments: fiscalDocuments.map((document) => ({
        id: document.id,
        operatorId: document.operatorId,
        operatorName:
          document.operator?.tradingName || document.operator?.legalName || "N/A",
        bookingRef: document.booking.bookingRef,
        passengerName: document.booking.passengerName,
        documentType: document.documentType,
        status: document.status,

        sellerName: document.sellerName,
        sellerTin: document.sellerTin,
        buyerName: document.buyerName,
        buyerTin: document.buyerTin,

        grossAmountRwf: document.grossAmountRwf,
        vatAmountRwf: document.vatAmountRwf,
        taxCategory: document.taxCategory,

        mockInvoiceNumber: document.mockInvoiceNumber,
        verificationCode: document.verificationCode,

        officialReceiptNumber: document.officialReceiptNumber,
        externalFiscalRef: document.externalFiscalRef,
        fiscalQrCode: document.fiscalQrCode,
        verificationUrl: document.verificationUrl,
        issuedAt: document.issuedAt,
        failureReason: document.failureReason,

        rawRequest: document.rawRequest,
        rawResponse: document.rawResponse,

        createdAt: document.createdAt,
        updatedAt: document.updatedAt
      }))
    };
  }
}
