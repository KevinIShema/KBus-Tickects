import { Controller, Get, Query } from "@nestjs/common";
import { SearchTripsDto } from "./dto/search-trips.dto";
import { SearchService } from "./search.service";

@Controller("search")
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get("trips")
  searchTrips(@Query() query: SearchTripsDto) {
    return this.searchService.searchTrips(query);
  }
}
