import { Module } from "@nestjs/common";
import { SeatHoldsCleanupJob } from "./seat-holds-cleanup.job";
import { SeatHoldsController } from "./seat-holds.controller";
import { SeatHoldsService } from "./seat-holds.service";

@Module({
  controllers: [SeatHoldsController],
  providers: [SeatHoldsService, SeatHoldsCleanupJob],
  exports: [SeatHoldsService]
})
export class SeatHoldsModule {}