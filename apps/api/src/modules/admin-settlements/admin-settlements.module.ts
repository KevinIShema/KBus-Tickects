import { Module } from "@nestjs/common";
import { AdminSettlementsController } from "./admin-settlements.controller";
import { AdminSettlementsService } from "./admin-settlements.service";

@Module({
  controllers: [AdminSettlementsController],
  providers: [AdminSettlementsService]
})
export class AdminSettlementsModule {}
