import { Controller, Get, Param } from "@nestjs/common";
import { EbmService } from "./ebm.service";

@Controller("ebm")
export class EbmController {
  constructor(private readonly ebmService: EbmService) {}

  @Get("booking/:bookingId")
  findByBooking(@Param("bookingId") bookingId: string) {
    return this.ebmService.findByBooking(bookingId);
  }

  @Get("operator/:operatorId/settlement")
  settlementByOperator(@Param("operatorId") operatorId: string) {
    return this.ebmService.settlementByOperator(operatorId);
  }
}
