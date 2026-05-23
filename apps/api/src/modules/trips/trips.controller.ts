import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { CreateTripDto } from "./dto/create-trip.dto";
import { TripsService } from "./trips.service";
import { UpdateTripDto } from "./dto/update-trip.dto";

@Controller("trips")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN")
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post()
  create(@Body() dto: CreateTripDto, @CurrentUser() user: AuthUserPayload) {
    return this.tripsService.create(dto, user);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUserPayload) {
    return this.tripsService.findAll(user);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @CurrentUser() user: AuthUserPayload) {
    return this.tripsService.findOne(id, user);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateTripDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.tripsService.update(id, dto, user);
  }
}
