import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { BusesModule } from "./modules/buses/buses.module";
import { HealthModule } from "./modules/health/health.module";
import { OperatorsModule } from "./modules/operators/operators.module";
import { PrismaModule } from "./modules/prisma/prisma.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    PrismaModule,
    HealthModule,
    OperatorsModule,
    BusesModule
  ],
  controllers: [],
  providers: []
})
export class AppModule {}
