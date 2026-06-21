-- CreateEnum
CREATE TYPE "public"."CommissionInvoicePeriodType" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM');

-- AlterTable
ALTER TABLE "public"."CommissionInvoice" ADD COLUMN     "periodType" "public"."CommissionInvoicePeriodType" NOT NULL DEFAULT 'CUSTOM';

-- CreateIndex
CREATE INDEX "CommissionInvoice_operatorId_status_idx" ON "public"."CommissionInvoice"("operatorId", "status");

-- CreateIndex
CREATE INDEX "CommissionInvoice_dueDate_status_idx" ON "public"."CommissionInvoice"("dueDate", "status");
