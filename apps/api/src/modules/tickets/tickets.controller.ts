import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { VerifyTicketDto } from "./dto/verify-ticket.dto";
import { TicketsService } from "./tickets.service";

@Controller("tickets")
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get("lookup")
  lookupTicket(
    @Query("phoneNumber") phoneNumber: string,
    @Query("ticketNumber") ticketNumber: string
  ) {
    return this.ticketsService.lookupTicket(phoneNumber, ticketNumber);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN", "DRIVER")
  @Get("driver-stats")
  getDriverStats(
    @Query("period") period: string | undefined,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.ticketsService.getDriverStats(period, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN", "DRIVER")
  @Get(":ticketCode")
  findByRef(
    @Param("ticketCode") ticketCode: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.ticketsService.findByRef(ticketCode, user);
  }

  @Post("verify")
  verify(@Body() dto: VerifyTicketDto) {
    return this.ticketsService.verifyPublic(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN", "DRIVER")
  @Post("verify-driver")
  verifyDriver(
    @Body() dto: VerifyTicketDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.ticketsService.verifyDriver(dto, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN", "DRIVER")
  @Post("mark-used")
  markUsed(
    @Body() dto: VerifyTicketDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.ticketsService.markUsed(dto, user);
  }
}
