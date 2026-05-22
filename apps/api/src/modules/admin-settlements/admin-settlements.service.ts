import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminSettlementsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview() {
    const operators = await this.prisma.operator.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });

    const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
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
