import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { BusesController } from "./buses.controller";
import { BusesService } from "./buses.service";

@Module({
  imports: [PrismaModule, AuditModule, JwtModule],
  controllers: [BusesController],
  providers: [BusesService]
})
export class BusesModule {}