import { Controller, Get, Query } from "@nestjs/common";
import { StopsService } from "./stops.service";

@Controller("stops")
export class StopsController {
  constructor(private readonly stopsService: StopsService) {}

  @Get("search")
  async searchStops(
    @Query("q") q?: string,
    @Query("limit") limit?: string
  ) {
    return this.stopsService.searchStops(
      q,
      Number(limit || 10)
    );
  }
}