import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { CreateRouteDto } from "./dto/create-route.dto";
import { UpdateRouteDto } from "./dto/update-route.dto";
import { RoutesService } from "./routes.service";

@Controller("routes")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN", "TRIP_STAFF")
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Post()
  create(@Body() dto: CreateRouteDto, @CurrentUser() user: AuthUserPayload) {
    return this.routesService.create(dto, user);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUserPayload) {
    return this.routesService.findAll(user);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @CurrentUser() user: AuthUserPayload) {
    return this.routesService.findOne(id, user);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateRouteDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.routesService.update(id, dto, user);
  }
}
