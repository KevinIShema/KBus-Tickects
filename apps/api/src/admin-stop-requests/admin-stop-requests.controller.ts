import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UseGuards
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { AdminStopRequestsService } from "./admin-stop-requests.service";
import { ApproveStopRequestDto } from "./dto/approve-stop-request.dto";
import { RejectStopRequestDto } from "./dto/reject-stop-request.dto";
import { MarkStopRequestDuplicateDto } from "./dto/mark-stop-request-duplicate.dto";

type RequestWithUser = Request & {
  user?: {
    id?: string;
    sub?: string;
    role?: string;
  };
};

@Controller("admin/stop-requests")
@UseGuards(JwtAuthGuard)
export class AdminStopRequestsController {
  constructor(private readonly adminStopRequestsService: AdminStopRequestsService) {}

  @Get()
  listStopRequests(@Req() req: RequestWithUser, @Query("status") status?: string) {
    return this.adminStopRequestsService.listAll(req.user || {}, status);
  }

  @Patch(":id/approve")
  approveStopRequest(
    @Req() req: RequestWithUser,
    @Param("id") id: string,
    @Body() dto: ApproveStopRequestDto
  ) {
    return this.adminStopRequestsService.approve(req.user || {}, id, dto);
  }

  @Patch(":id/reject")
  rejectStopRequest(
    @Req() req: RequestWithUser,
    @Param("id") id: string,
    @Body() dto: RejectStopRequestDto
  ) {
    return this.adminStopRequestsService.reject(req.user || {}, id, dto);
  }

  @Patch(":id/duplicate")
  markStopRequestDuplicate(
    @Req() req: RequestWithUser,
    @Param("id") id: string,
    @Body() dto: MarkStopRequestDuplicateDto
  ) {
    return this.adminStopRequestsService.markDuplicate(req.user || {}, id, dto);
  }
}