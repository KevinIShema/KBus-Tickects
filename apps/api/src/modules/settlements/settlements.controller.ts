import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { SettlementsService } from "./settlements.service";

@Controller("operators")
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettlementsController {
  constructor(private readonly settlementsService: SettlementsService) {}

  @Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN")
  @Get(":operatorId/settlement")
  getOperatorSettlement(@Param("operatorId") operatorId: string) {
    return this.settlementsService.getOperatorSettlement(operatorId);
  }
}
