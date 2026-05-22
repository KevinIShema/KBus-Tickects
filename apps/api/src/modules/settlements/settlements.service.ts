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

    const fiscalDocuments = await this.prisma.fiscalDocument.findMany({
      where: {
        operatorId
      },
      orderBy: {
        createdAt: "desc"
      },
      include: {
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
      summary: {
        grossTicketSalesRwf,
        platformCommissionRwf,
        operatorPayoutRwf,
        passengerReceiptCount: passengerReceipts.length,
        platformInvoiceCount: platformInvoices.length,
        fiscalDocumentCount: fiscalDocuments.length
      },
      recentDocuments: fiscalDocuments.slice(0, 20).map((doc) => ({
        id: doc.id,
        bookingRef: doc.booking.bookingRef,
        passengerName: doc.booking.passengerName,
        documentType: doc.documentType,
        status: doc.status,
        sellerName: doc.sellerName,
        sellerTin: doc.sellerTin,
        buyerName: doc.buyerName,
        buyerTin: doc.buyerTin,
        itemName: doc.itemName,
        grossAmountRwf: doc.grossAmountRwf,
        vatAmountRwf: doc.vatAmountRwf,
        taxCategory: doc.taxCategory,
        platformCommissionRwf: doc.platformCommissionRwf,
        operatorPayoutRwf: doc.operatorPayoutRwf,
        mockInvoiceNumber: doc.mockInvoiceNumber,
        verificationCode: doc.verificationCode,
        createdAt: doc.createdAt
      }))
    };
  }
}
