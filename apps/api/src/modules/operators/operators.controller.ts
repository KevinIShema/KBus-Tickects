import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { CreateOperatorDto } from "./dto/create-operator.dto";
import { UpdateOperatorStatusDto } from "./dto/update-operator-status.dto";
import { OperatorsService } from "./operators.service";
import { UpdateOperatorDto } from "./dto/update-operator.dto";

@Controller("operators")
export class OperatorsController {
  constructor(private readonly operatorsService: OperatorsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN")
  @Post()
  create(@Body() dto: CreateOperatorDto, @CurrentUser() user: AuthUserPayload) {
    return this.operatorsService.create(dto, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN")
  @Get()
  findAll() {
    return this.operatorsService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN", "TRIP_STAFF")
  @Get("me")
  me(@CurrentUser() user: AuthUserPayload) {
    return this.operatorsService.findMine(user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN")
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.operatorsService.findOne(id);
  }
  

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get("me/fiscal-documents")
  @Roles("OPERATOR_ADMIN", "TRIP_STAFF")
  findMyFiscalDocuments(@CurrentUser() user: AuthUserPayload) {
    return this.operatorsService.findMyFiscalDocuments(user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN")
  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateOperatorDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.operatorsService.update(id, dto, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN")
  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateOperatorStatusDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.operatorsService.updateStatus(id, dto, user);
  }
}
