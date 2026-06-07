import { Module } from "@nestjs/common";
import { PrismaModule } from "../modules/prisma/prisma.module";
import { AdminStopRequestsController } from "./admin-stop-requests.controller";
import { AdminStopRequestsService } from "./admin-stop-requests.service";

@Module({
  imports: [PrismaModule],
  controllers: [AdminStopRequestsController],
  providers: [AdminStopRequestsService]
})
export class AdminStopRequestsModule {}