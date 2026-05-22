/*
  Warnings:

  - A unique constraint covering the columns `[invoiceNumber]` on the table `EbmReceipt` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[verificationCode]` on the table `EbmReceipt` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[tin]` on the table `Operator` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[ruraLicenseNo]` on the table `Operator` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[providerRef]` on the table `Payment` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "public"."FiscalDocumentType" AS ENUM ('OPERATOR_PASSENGER_RECEIPT', 'PLATFORM_COMMISSION_INVOICE');

-- CreateEnum
CREATE TYPE "public"."FiscalDocumentStatus" AS ENUM ('MOCKED', 'PENDING', 'SUBMITTED', 'FAILED');

-- CreateEnum
CREATE TYPE "public"."TaxCategory" AS ENUM ('EXEMPT', 'VATABLE', 'ZERO_RATED');

-- CreateTable
CREATE TABLE "public"."FiscalDocument" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "operatorId" TEXT,
    "documentType" "public"."FiscalDocumentType" NOT NULL,
    "status" "public"."FiscalDocumentStatus" NOT NULL DEFAULT 'MOCKED',
    "sellerName" TEXT NOT NULL,
    "sellerTin" TEXT NOT NULL,
    "buyerName" TEXT,
    "buyerPhone" TEXT,
    "buyerTin" TEXT,
    "itemName" TEXT NOT NULL,
    "grossAmountRwf" INTEGER NOT NULL,
    "vatAmountRwf" INTEGER NOT NULL DEFAULT 0,
    "taxCategory" "public"."TaxCategory" NOT NULL DEFAULT 'EXEMPT',
    "platformCommissionRwf" INTEGER,
    "operatorPayoutRwf" INTEGER,
    "mockInvoiceNumber" TEXT NOT NULL,
    "verificationCode" TEXT NOT NULL,
    "rawRequest" JSONB,
    "rawResponse" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FiscalDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FiscalDocument_mockInvoiceNumber_key" ON "public"."FiscalDocument"("mockInvoiceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "FiscalDocument_verificationCode_key" ON "public"."FiscalDocument"("verificationCode");

-- CreateIndex
CREATE INDEX "FiscalDocument_bookingId_idx" ON "public"."FiscalDocument"("bookingId");

-- CreateIndex
CREATE INDEX "FiscalDocument_operatorId_idx" ON "public"."FiscalDocument"("operatorId");

-- CreateIndex
CREATE INDEX "FiscalDocument_documentType_idx" ON "public"."FiscalDocument"("documentType");

-- CreateIndex
CREATE UNIQUE INDEX "EbmReceipt_invoiceNumber_key" ON "public"."EbmReceipt"("invoiceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "EbmReceipt_verificationCode_key" ON "public"."EbmReceipt"("verificationCode");

-- CreateIndex
CREATE UNIQUE INDEX "Operator_tin_key" ON "public"."Operator"("tin");

-- CreateIndex
CREATE UNIQUE INDEX "Operator_ruraLicenseNo_key" ON "public"."Operator"("ruraLicenseNo");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_providerRef_key" ON "public"."Payment"("providerRef");

-- AddForeignKey
ALTER TABLE "public"."FiscalDocument" ADD CONSTRAINT "FiscalDocument_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "public"."Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FiscalDocument" ADD CONSTRAINT "FiscalDocument_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE SET NULL ON UPDATE CASCADE;
