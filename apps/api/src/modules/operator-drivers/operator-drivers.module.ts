import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { AuthModule } from "../auth/auth.module";
import { OperatorDriversController } from "./operator-drivers.controller";
import { OperatorDriversService } from "./operator-drivers.service";

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [OperatorDriversController],
  providers: [OperatorDriversService]
})
export class OperatorDriversModule {}
