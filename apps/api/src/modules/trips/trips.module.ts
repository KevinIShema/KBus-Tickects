import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { AuthModule } from "../auth/auth.module";
import { TripsController } from "./trips.controller";
import { TripsService } from "./trips.service";

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [TripsController],
  providers: [TripsService]
})
export class TripsModule {}
