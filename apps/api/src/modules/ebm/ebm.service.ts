import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class EbmService {
  constructor(private readonly prisma: PrismaService) {}

  async findByBooking(bookingId: string) {
    const docs = await this.prisma.fiscalDocument.findMany({
      where: {
        bookingId
      },
      orderBy: {
        createdAt: "asc"
      }
    });

    if (docs.length === 0) {
      throw new NotFoundException("No fiscal documents found for this booking");
    }

    return docs;
  }

  async settlementByOperator(operatorId: string) {
    const docs = await this.prisma.fiscalDocument.findMany({
      where: {
        operatorId
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const passengerReceipts = docs.filter(
      (doc) => doc.documentType === "OPERATOR_PASSENGER_RECEIPT"
    );

    const platformInvoices = docs.filter(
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
      operatorId,
      grossTicketSalesRwf,
      platformCommissionRwf,
      operatorPayoutRwf,
      passengerReceiptCount: passengerReceipts.length,
      platformInvoiceCount: platformInvoices.length,
      documents: docs
    };
  }
}
