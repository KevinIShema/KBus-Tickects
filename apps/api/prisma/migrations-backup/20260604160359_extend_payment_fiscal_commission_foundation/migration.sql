/*
  Warnings:

  - A unique constraint covering the columns `[externalReference]` on the table `Payment` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "public"."PaymentSettlementMode" AS ENUM ('DIRECT_TO_OPERATOR', 'PLATFORM_WALLET');

-- CreateEnum
CREATE TYPE "public"."OperatorPaymentAccountType" AS ENUM ('MOMO_PHONE', 'MOMO_MERCHANT_CODE', 'BANK_ACCOUNT', 'PROVIDER_SUB_MERCHANT', 'MANUAL_REFERENCE');

-- CreateEnum
CREATE TYPE "public"."CommissionInvoiceStatus" AS ENUM ('DRAFT', 'ISSUED', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "public"."CommissionPaymentMethod" AS ENUM ('MTN_MOMO', 'AIRTEL_MONEY', 'BANK', 'CASH', 'MANUAL');

-- AlterTable
ALTER TABLE "public"."FiscalDocument" ADD COLUMN     "externalFiscalRef" TEXT,
ADD COLUMN     "failureReason" TEXT,
ADD COLUMN     "fiscalQrCode" TEXT,
ADD COLUMN     "issuedAt" TIMESTAMP(3),
ADD COLUMN     "officialReceiptNumber" TEXT,
ADD COLUMN     "verificationUrl" TEXT;

-- AlterTable
ALTER TABLE "public"."Payment" ADD COLUMN     "confirmedAt" TIMESTAMP(3),
ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "externalReference" TEXT,
ADD COLUMN     "failedAt" TIMESTAMP(3),
ADD COLUMN     "operatorId" TEXT,
ADD COLUMN     "operatorPaymentAccountId" TEXT,
ADD COLUMN     "rawCallback" JSONB,
ADD COLUMN     "rawRequest" JSONB,
ADD COLUMN     "rawStatus" JSONB,
ADD COLUMN     "receiverCode" TEXT,
ADD COLUMN     "receiverLabel" TEXT,
ADD COLUMN     "receiverPhone" TEXT,
ADD COLUMN     "settlementMode" "public"."PaymentSettlementMode" NOT NULL DEFAULT 'DIRECT_TO_OPERATOR';

-- AlterTable
ALTER TABLE "public"."Refund" ADD COLUMN     "adminNote" TEXT,
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedByUserId" TEXT,
ADD COLUMN     "operatorDecisionNote" TEXT,
ADD COLUMN     "operatorId" TEXT,
ADD COLUMN     "passengerName" TEXT,
ADD COLUMN     "passengerPhone" TEXT,
ADD COLUMN     "paymentId" TEXT,
ADD COLUMN     "processedAt" TIMESTAMP(3),
ADD COLUMN     "processedByUserId" TEXT,
ADD COLUMN     "refundedAt" TIMESTAMP(3),
ADD COLUMN     "rejectedAt" TIMESTAMP(3),
ADD COLUMN     "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "requestedByUserId" TEXT;

-- CreateTable
CREATE TABLE "public"."CommissionInvoice" (
    "id" TEXT NOT NULL,
    "operatorId" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "dueDate" TIMESTAMP(3),
    "grossSalesRwf" INTEGER NOT NULL,
    "refundedSalesRwf" INTEGER NOT NULL DEFAULT 0,
    "netSalesRwf" INTEGER NOT NULL,
    "ticketCount" INTEGER NOT NULL,
    "refundedTicketCount" INTEGER NOT NULL DEFAULT 0,
    "commissionRate" DECIMAL(5,2) NOT NULL,
    "commissionAmountRwf" INTEGER NOT NULL,
    "amountPaidRwf" INTEGER NOT NULL DEFAULT 0,
    "outstandingAmountRwf" INTEGER NOT NULL,
    "status" "public"."CommissionInvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "notes" TEXT,
    "issuedAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommissionInvoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CommissionInvoiceLine" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "bookingId" TEXT,
    "ticketId" TEXT,
    "paymentId" TEXT,
    "fareAmountRwf" INTEGER NOT NULL,
    "commissionRate" DECIMAL(5,2) NOT NULL,
    "commissionAmountRwf" INTEGER NOT NULL,
    "isRefunded" BOOLEAN NOT NULL DEFAULT false,
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommissionInvoiceLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CommissionPayment" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "amountRwf" INTEGER NOT NULL,
    "method" "public"."CommissionPaymentMethod" NOT NULL,
    "reference" TEXT,
    "notes" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recordedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommissionPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."OperatorPaymentAccount" (
    "id" TEXT NOT NULL,
    "operatorId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "accountType" "public"."OperatorPaymentAccountType" NOT NULL,
    "settlementMode" "public"."PaymentSettlementMode" NOT NULL DEFAULT 'DIRECT_TO_OPERATOR',
    "accountName" TEXT,
    "phoneNumber" TEXT,
    "merchantCode" TEXT,
    "bankName" TEXT,
    "bankAccountNo" TEXT,
    "subMerchantId" TEXT,
    "manualReference" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OperatorPaymentAccount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CommissionInvoice_invoiceNumber_key" ON "public"."CommissionInvoice"("invoiceNumber");

-- CreateIndex
CREATE INDEX "CommissionInvoice_operatorId_idx" ON "public"."CommissionInvoice"("operatorId");

-- CreateIndex
CREATE INDEX "CommissionInvoice_status_idx" ON "public"."CommissionInvoice"("status");

-- CreateIndex
CREATE INDEX "CommissionInvoice_periodStart_periodEnd_idx" ON "public"."CommissionInvoice"("periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "CommissionInvoiceLine_invoiceId_idx" ON "public"."CommissionInvoiceLine"("invoiceId");

-- CreateIndex
CREATE INDEX "CommissionInvoiceLine_bookingId_idx" ON "public"."CommissionInvoiceLine"("bookingId");

-- CreateIndex
CREATE INDEX "CommissionInvoiceLine_ticketId_idx" ON "public"."CommissionInvoiceLine"("ticketId");

-- CreateIndex
CREATE INDEX "CommissionInvoiceLine_paymentId_idx" ON "public"."CommissionInvoiceLine"("paymentId");

-- CreateIndex
CREATE INDEX "CommissionPayment_invoiceId_idx" ON "public"."CommissionPayment"("invoiceId");

-- CreateIndex
CREATE INDEX "CommissionPayment_recordedByUserId_idx" ON "public"."CommissionPayment"("recordedByUserId");

-- CreateIndex
CREATE INDEX "OperatorPaymentAccount_operatorId_idx" ON "public"."OperatorPaymentAccount"("operatorId");

-- CreateIndex
CREATE INDEX "OperatorPaymentAccount_provider_idx" ON "public"."OperatorPaymentAccount"("provider");

-- CreateIndex
CREATE INDEX "OperatorPaymentAccount_createdByUserId_idx" ON "public"."OperatorPaymentAccount"("createdByUserId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_externalReference_key" ON "public"."Payment"("externalReference");

-- CreateIndex
CREATE INDEX "Payment_operatorId_idx" ON "public"."Payment"("operatorId");

-- CreateIndex
CREATE INDEX "Payment_operatorPaymentAccountId_idx" ON "public"."Payment"("operatorPaymentAccountId");

-- CreateIndex
CREATE INDEX "Payment_status_idx" ON "public"."Payment"("status");

-- CreateIndex
CREATE INDEX "Payment_provider_idx" ON "public"."Payment"("provider");

-- CreateIndex
CREATE INDEX "Refund_operatorId_idx" ON "public"."Refund"("operatorId");

-- CreateIndex
CREATE INDEX "Refund_paymentId_idx" ON "public"."Refund"("paymentId");

-- CreateIndex
CREATE INDEX "Refund_status_idx" ON "public"."Refund"("status");

-- AddForeignKey
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_operatorPaymentAccountId_fkey" FOREIGN KEY ("operatorPaymentAccountId") REFERENCES "public"."OperatorPaymentAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Refund" ADD CONSTRAINT "Refund_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Refund" ADD CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "public"."Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Refund" ADD CONSTRAINT "Refund_requestedByUserId_fkey" FOREIGN KEY ("requestedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Refund" ADD CONSTRAINT "Refund_approvedByUserId_fkey" FOREIGN KEY ("approvedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Refund" ADD CONSTRAINT "Refund_processedByUserId_fkey" FOREIGN KEY ("processedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CommissionInvoice" ADD CONSTRAINT "CommissionInvoice_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CommissionInvoiceLine" ADD CONSTRAINT "CommissionInvoiceLine_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "public"."CommissionInvoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CommissionInvoiceLine" ADD CONSTRAINT "CommissionInvoiceLine_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "public"."Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CommissionInvoiceLine" ADD CONSTRAINT "CommissionInvoiceLine_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "public"."Ticket"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CommissionInvoiceLine" ADD CONSTRAINT "CommissionInvoiceLine_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "public"."Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CommissionPayment" ADD CONSTRAINT "CommissionPayment_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "public"."CommissionInvoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CommissionPayment" ADD CONSTRAINT "CommissionPayment_recordedByUserId_fkey" FOREIGN KEY ("recordedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OperatorPaymentAccount" ADD CONSTRAINT "OperatorPaymentAccount_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OperatorPaymentAccount" ADD CONSTRAINT "OperatorPaymentAccount_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
