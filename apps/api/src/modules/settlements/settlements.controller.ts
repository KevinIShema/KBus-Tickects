import { Controller, Get, Param } from "@nestjs/common";
import { SettlementsService } from "./settlements.service";

@Controller("operators")
export class SettlementsController {
  constructor(private readonly settlementsService: SettlementsService) {}

  @Get(":operatorId/settlement")
  getOperatorSettlement(@Param("operatorId") operatorId: string) {
    return this.settlementsService.getOperatorSettlement(operatorId);
  }
}
