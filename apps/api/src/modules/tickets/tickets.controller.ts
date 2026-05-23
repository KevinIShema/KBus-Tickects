import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { TicketsService } from "./tickets.service";
import { VerifyTicketDto } from "./dto/verify-ticket.dto";

@Controller("tickets")
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get(":ticketRef")
  findByRef(@Param("ticketRef") ticketRef: string) {
    return this.ticketsService.findByRef(ticketRef);
  }

  @Post("verify")
  verify(@Body() dto: VerifyTicketDto) {
    return this.ticketsService.verify(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN", "OPERATOR_ADMIN", "DRIVER")
  @Post("mark-used")
  markUsed(@Body() dto: VerifyTicketDto) {
    return this.ticketsService.markUsed(dto);
  }
}
