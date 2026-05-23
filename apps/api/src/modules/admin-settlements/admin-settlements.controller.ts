import { Controller, Get, UseGuards } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AdminSettlementsService } from "./admin-settlements.service";

@Controller("admin/settlements")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminSettlementsController {
  constructor(private readonly adminSettlementsService: AdminSettlementsService) {}

  @Roles("PLATFORM_ADMIN")
  @Get("overview")
  overview() {
    return this.adminSettlementsService.overview();
  }
}
