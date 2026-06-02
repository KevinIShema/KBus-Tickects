import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards
} from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { BusesService } from "./buses.service";
import { CreateBusDto } from "./dto/create-bus.dto";
import { UpdateBusDto } from "./dto/update-bus.dto";

@Controller("buses")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN", "TRIP_STAFF")
export class BusesController {
  constructor(private readonly busesService: BusesService) {}

  @Post()
  create(@Body() dto: CreateBusDto, @CurrentUser() user: AuthUserPayload) {
    return this.busesService.create(dto, user);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUserPayload) {
    return this.busesService.findAll(user);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @CurrentUser() user: AuthUserPayload) {
    return this.busesService.findOne(id, user);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateBusDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.busesService.update(id, dto, user);
  }

  @Delete(":id")
  deactivate(@Param("id") id: string, @CurrentUser() user: AuthUserPayload) {
    return this.busesService.deactivate(id, user);
  }
}