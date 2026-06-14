// // 

// import { Module } from "@nestjs/common";
// import { FiscalModule } from "../fiscal/fiscal.module";
// import { PrismaModule } from "../prisma/prisma.module";
// import { PaymentsController } from "./payments.controller";
// import { PaymentsService } from "./payments.service";
// import { AuditModule } from "../audit/audit.module";


// @Module({
//   imports: [PrismaModule, FiscalModule, AuditModule],}



import { Module } from "@nestjs/common";
import { FiscalModule } from "../fiscal/fiscal.module";
import { PrismaModule } from "../prisma/prisma.module";
import { PaymentsController } from "./payments.controller";
import { PaymentsService } from "./payments.service";
import { AuditModule } from "../audit/audit.module";


@Module({
  imports: [PrismaModule, FiscalModule, AuditModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],

})
export class PaymentsModule {}