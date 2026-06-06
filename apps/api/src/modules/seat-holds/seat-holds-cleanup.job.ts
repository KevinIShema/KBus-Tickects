import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { SeatHoldsService } from "./seat-holds.service";

@Injectable()
export class SeatHoldsCleanupJob {
  private readonly logger = new Logger(SeatHoldsCleanupJob.name);

  constructor(private readonly seatHoldsService: SeatHoldsService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async releaseExpiredHolds() {
    const result = await this.seatHoldsService.cleanupExpiredHolds();

    if (result.releasedSeatCount > 0) {
      this.logger.log(
        `Released ${result.releasedSeatCount} expired held seat(s) from ${result.releasedHoldCount} hold(s).`
      );
    }
  }
}