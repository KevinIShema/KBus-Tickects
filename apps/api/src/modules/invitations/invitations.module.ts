import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { AuthModule } from "../auth/auth.module";
import { InvitationsController } from "./invitations.controller";
import { InvitationsService } from "./invitations.service";

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [InvitationsController],
  providers: [InvitationsService]
})
export class InvitationsModule {}
