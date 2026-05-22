import { Body, Controller, Get, Param, Post } from "@nestjs/common";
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

  @Post("mark-used")
  markUsed(@Body() dto: VerifyTicketDto) {
    return this.ticketsService.markUsed(dto);
  }
}
