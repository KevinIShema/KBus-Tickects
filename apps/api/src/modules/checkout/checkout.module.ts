import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../prisma/prisma.module";
import { PaymentsModule } from "../payments/payments.module";
import { FiscalModule } from "../fiscal/fiscal.module";
import { CheckoutController } from "./checkout.controller";
import { CheckoutService } from "./checkout.service";
import { AuditModule } from "../audit/audit.module";


@Module({
  imports: [
    PrismaModule,
    PaymentsModule,
    AuditModule,
    FiscalModule,
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET || "change_this_access_secret"
    })
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService]
})
export class CheckoutModule {}