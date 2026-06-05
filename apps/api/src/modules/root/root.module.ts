import { Module } from "@nestjs/common";
import { RootController } from "./root.controller";
import { PaymentsModule } from "../payments/payments.module";
import { AuthModule } from "../auth/auth.module";


@Module({
  imports: [PaymentsModule, AuthModule],
  controllers: [RootController]
})
export class RootModule {}
