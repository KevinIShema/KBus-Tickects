import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards
} from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { assertOperatorAccess } from "../../common/security/assert-operator-access";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { SettlementsService } from "./settlements.service";

@Controller("operators")
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettlementsController {
  constructor(
    private readonly settlementsService: SettlementsService
  ) {}

  @Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN")
  @Get(":operatorId/settlement")
  getOperatorSettlement(
    @Param("operatorId") operatorId: string,
    @Query("from") from: string | undefined,
    @Query("to") to: string | undefined,
    @CurrentUser() user: AuthUserPayload
  ) {
    assertOperatorAccess(user, operatorId);

    return this.settlementsService.getOperatorSettlement(
      operatorId,
      from,
      to
    );
  }
}