import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { AuthModule } from "../auth/auth.module";
import { OperatorsController } from "./operators.controller";
import { OperatorsService } from "./operators.service";

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [OperatorsController],
  providers: [OperatorsService]
})
export class OperatorsModule {}
