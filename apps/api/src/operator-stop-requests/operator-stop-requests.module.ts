import { Module } from "@nestjs/common";
import { PrismaModule } from "../modules/prisma/prisma.module";
import { OperatorStopRequestsController } from "./operator-stop-requests.controller";
import { OperatorStopRequestsService } from "./operator-stop-requests.service";

@Module({
  imports: [PrismaModule],
  controllers: [OperatorStopRequestsController],
  providers: [OperatorStopRequestsService]
})
export class OperatorStopRequestsModule {}