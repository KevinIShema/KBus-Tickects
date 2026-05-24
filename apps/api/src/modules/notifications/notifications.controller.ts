import { Controller, Get, UseGuards } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { NotificationsService } from "./notifications.service";

@Controller("admin/notifications")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("PLATFORM_ADMIN")
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findRecent() {
    return this.notificationsService.findRecent();
  }
}
