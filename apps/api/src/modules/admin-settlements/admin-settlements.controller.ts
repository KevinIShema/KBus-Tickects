import { Controller, Get } from "@nestjs/common";
import { AdminSettlementsService } from "./admin-settlements.service";

@Controller("admin/settlements")
export class AdminSettlementsController {
  constructor(private readonly adminSettlementsService: AdminSettlementsService) {}

  @Get("overview")
  overview() {
    return this.adminSettlementsService.overview();
  }
}
