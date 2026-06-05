-- AlterTable
ALTER TABLE "public"."Payment" ADD COLUMN     "reservationId" TEXT,
ADD COLUMN     "verifiedAt" TIMESTAMP(3);

-- AddForeignKey
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "public"."Reservation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
