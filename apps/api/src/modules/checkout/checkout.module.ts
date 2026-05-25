import { Module } from "@nestjs/common";
import { CheckoutController } from "./checkout.controller";
import { CheckoutService } from "./checkout.service";
import { PrismaModule } from "../prisma/prisma.module";
import { PaymentsModule } from "../payments/payments.module";
import { FiscalModule } from "../fiscal/fiscal.module";

@Module({
  imports: [PrismaModule, PaymentsModule, FiscalModule],
  controllers: [CheckoutController],
  providers: [CheckoutService]
})
export class CheckoutModule {}