import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { AcceptInvitationDto } from "./dto/accept-invitation.dto";
import { CreateDriverInvitationDto } from "./dto/create-driver-invitation.dto";
import { InvitationsService } from "./invitations.service";
// import { CreateOperatorAdminInvitationDto }
// from "./dto/create-operator-admin-invitation.dto";

@Controller()
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN")
  @Get("operator/driver-invitations")
  findMyDriverInvitations(@CurrentUser() user: AuthUserPayload) {
    return this.invitationsService.findMyDriverInvitations(user);
  }

 @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("PLATFORM_ADMIN")
  @Post("admin/operators/:operatorId/invitations")
  createOperatorAdminInvitation(
    @Param("operatorId") operatorId: string,
    @Body() dto: CreateDriverInvitationDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.invitationsService.createOperatorAdminInvitation(
      operatorId,
      dto,
      user
    );
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN")
  @Patch("operator/driver-invitations/:id/revoke")
  revokeDriverInvitation(
    @Param("id") id: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.invitationsService.revokeDriverInvitation(id, user);
  }




  @Post("auth/accept-invitation")
  acceptInvitation(@Body() dto: AcceptInvitationDto) {
    return this.invitationsService.acceptInvitation(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN")
  @Post("operator/driver-invitations")
  createDriverInvitation(
    @Body() dto: CreateDriverInvitationDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.invitationsService.createDriverInvitation(dto, user);
  }


  // GET /api/admin/invitations
@Get("admin/invitations")
async getAllInvitations() {
  return this.invitationsService.findAllInvitations();
}

// POST /api/admin/invitations/:id/revoke
@Post("admin/invitations/:id/revoke")
async revokeInvitation(@Param("id") id: string) {
  return this.invitationsService.adminRevokeInvitation(id);
}
}
