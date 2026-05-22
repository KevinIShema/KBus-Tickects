import { Module } from "@nestjs/common";
import { EbmController } from "./ebm.controller";
import { EbmService } from "./ebm.service";

@Module({
  controllers: [EbmController],
  providers: [EbmService]
})
export class EbmModule {}
