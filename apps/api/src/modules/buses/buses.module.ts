import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { AuthModule } from "../auth/auth.module";
import { BusesController } from "./buses.controller";
import { BusesService } from "./buses.service";

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [BusesController],
  providers: [BusesService]
})
export class BusesModule {}
