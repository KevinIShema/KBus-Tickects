import { Controller, Get, Post, Param } from "@nestjs/common";
import { InvitationsService } from "./invitations.service";

@Controller("admin/invitations")
export class AdminInvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Get()
  getAllInvitations() {
    return this.invitationsService.findAllInvitations();
  }

  @Post(":id/revoke")
  revokeInvitation(@Param("id") id: string) {
    return this.invitationsService.adminRevokeInvitation(id);
  }
}
