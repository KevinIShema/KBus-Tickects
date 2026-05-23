import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { UpdateUserStatusDto } from "../admin-users/dto/update-user-status.dto";
import { CreateOperatorDriverDto } from "./dto/create-operator-driver.dto";
import { OperatorDriversService } from "./operator-drivers.service";

@Controller("operator/drivers")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("OPERATOR_ADMIN")
export class OperatorDriversController {
  constructor(private readonly operatorDriversService: OperatorDriversService) {}

  @Get()
  findMine(@CurrentUser() user: AuthUserPayload) {
    return this.operatorDriversService.findMine(user);
  }

  @Post()
  create(
    @Body() dto: CreateOperatorDriverDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.operatorDriversService.create(dto, user);
  }

  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.operatorDriversService.updateStatus(id, dto.isActive, user);
  }
}
