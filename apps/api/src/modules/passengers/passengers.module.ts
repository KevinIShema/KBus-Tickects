import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../prisma/prisma.module";
import { PassengersController } from "./passengers.controller";
import { PassengersService } from "./passengers.service";

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET || "change_this_access_secret"
    })
  ],
  controllers: [PassengersController],
  providers: [PassengersService]
})
export class PassengersModule {}