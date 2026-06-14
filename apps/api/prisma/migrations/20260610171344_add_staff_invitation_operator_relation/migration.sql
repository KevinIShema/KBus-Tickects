-- AddForeignKey
ALTER TABLE "public"."StaffInvitation" ADD CONSTRAINT "StaffInvitation_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "public"."Operator"("id") ON DELETE SET NULL ON UPDATE CASCADE;
