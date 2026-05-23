import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AdminSettlementsController } from "./admin-settlements.controller";
import { AdminSettlementsService } from "./admin-settlements.service";

@Module({
  imports: [AuthModule],
  controllers: [AdminSettlementsController],
  providers: [AdminSettlementsService]
})
export class AdminSettlementsModule {}
