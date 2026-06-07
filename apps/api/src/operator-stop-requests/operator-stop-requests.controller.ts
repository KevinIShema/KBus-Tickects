import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards
} from "@nestjs/common";
import { Request } from "express";
import { OperatorStopRequestsService } from "./operator-stop-requests.service";
import { CreateOperatorStopRequestDto } from "./dto/create-operator-stop-request.dto";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";

type RequestWithUser = Request & {
  user?: {
    id?: string;
    sub?: string;
    role?: string;
    operatorId?: string | null;
  };
};

@Controller("operator/stop-requests")
@UseGuards(JwtAuthGuard)
export class OperatorStopRequestsController {
  constructor(
    private readonly operatorStopRequestsService: OperatorStopRequestsService
  ) {}

  @Get()
  listMyStopRequests(@Req() req: RequestWithUser) {
    return this.operatorStopRequestsService.listForOperator(req.user || {});
  }

  @Post()
  createStopRequest(
    @Req() req: RequestWithUser,
    @Body() dto: CreateOperatorStopRequestDto
  ) {
    return this.operatorStopRequestsService.createForOperator(req.user || {}, dto);
  }
}