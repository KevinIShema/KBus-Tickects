import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards
} from "@nestjs/common";

import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AuthUserPayload } from "../../common/types/auth-user-payload";
import { ChangeTripBusDto } from "./dto/change-trip-bus.dto";
import { CancelTripDto } from "./dto/cancel-trip.dto";
import { CreateTripDto } from "./dto/create-trip.dto";
import { UpdateTripDto } from "./dto/update-trip.dto";
import { TripsService } from "./trips.service";

type RequestWithUser = {
  user: AuthUserPayload;
};

  @Controller("trips")
  @UseGuards(JwtAuthGuard, RolesGuard)
  export class TripsController {
    constructor(private readonly tripsService: TripsService) {}

  @Post()
  @Roles("OPERATOR_ADMIN", "TRIP_STAFF")
  create(@Body() dto: CreateTripDto, @Req() req: RequestWithUser) {
    return this.tripsService.create(dto, req.user);
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.tripsService.findAll(req.user);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @Req() req: RequestWithUser) {
    return this.tripsService.findOne(id, req.user);
  }

  @Patch(":id/close")
  closeTrip(@Param("id") id: string, @Req() req: RequestWithUser) {
    return this.tripsService.closeTrip(id, req.user);
  }

  @Patch(":id/cancel")
  cancelTrip(
    @Param("id") id: string,
    @Body() dto: CancelTripDto,
    @Req() req: RequestWithUser
  ) {
    return this.tripsService.cancelTrip(id, dto.reason, req.user);
  }

  @Patch(":id/change-bus")
  changeBus(
    @Param("id") id: string,
    @Body() dto: ChangeTripBusDto,
    @Req() req: RequestWithUser
  ) {
    return this.tripsService.changeBus(id, dto.busId, req.user);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateTripDto,
    @Req() req: RequestWithUser
  ) {
    return this.tripsService.update(id, dto, req.user);
  }
}