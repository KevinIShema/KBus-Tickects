import { Module } from "@nestjs/common";
import { BusesController } from "./buses.controller";
import { BusesService } from "./buses.service";
import { PrismaModule } from "../prisma/prisma.module";
import { AuditModule } from "../audit/audit.module";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [BusesController],
  providers: [BusesService]
})
export class BusesModule {}