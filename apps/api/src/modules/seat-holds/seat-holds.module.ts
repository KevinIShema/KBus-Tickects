import { Module } from "@nestjs/common";
import { SeatHoldsController } from "./seat-holds.controller";
import { SeatHoldsService } from "./seat-holds.service";

@Module({
  controllers: [SeatHoldsController],
  providers: [SeatHoldsService]
})
export class SeatHoldsModule {}
