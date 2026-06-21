import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { CommissionInvoicePdfService } from "./commission-invoice-pdf.service";
import {
  AdminCommissionInvoicesController,
  OperatorCommissionInvoicesController
} from "./commission-invoices.controller";
import { CommissionInvoicesService } from "./commission-invoices.service";

@Module({
  imports: [
    PrismaModule,
    AuditModule
  ],
  controllers: [
    AdminCommissionInvoicesController,
    OperatorCommissionInvoicesController
  ],
  providers: [
    CommissionInvoicesService,
    CommissionInvoicePdfService
  ],
  exports: [
    CommissionInvoicesService
  ]
})
export class CommissionInvoicesModule {}