import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UseGuards
} from "@nestjs/common";
import type { Response } from "express";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { CommissionInvoicesService } from "./commission-invoices.service";
import { CancelCommissionInvoiceDto } from "./dto/cancel-commission-invoice.dto";
import { IssueCommissionInvoiceDto } from "./dto/issue-commission-invoice.dto";
import { ListCommissionInvoicesQueryDto } from "./dto/list-commission-invoices-query.dto";
import { PreviewCommissionInvoiceDto } from "./dto/preview-commission-invoice.dto";
import { RecordCommissionPaymentDto } from "./dto/record-commission-payment.dto";

@Controller("admin/commission-invoices")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("PLATFORM_ADMIN")
export class AdminCommissionInvoicesController {
  constructor(
    private readonly commissionInvoicesService: CommissionInvoicesService
  ) {}

  @Get()
  list(
    @CurrentUser() actor: AuthUserPayload,
    @Query() query: ListCommissionInvoicesQueryDto
  ) {
    return this.commissionInvoicesService.listAdmin(
      actor,
      query
    );
  }

  @Post("preview")
  preview(
    @Body() dto: PreviewCommissionInvoiceDto,
    @CurrentUser() actor: AuthUserPayload
  ) {
    return this.commissionInvoicesService.preview(
      dto,
      actor
    );
  }

  @Post("issue")
  issue(
    @Body() dto: IssueCommissionInvoiceDto,
    @CurrentUser() actor: AuthUserPayload
  ) {
    return this.commissionInvoicesService.issue(
      dto,
      actor
    );
  }



  @Get(":id/pdf")
  async downloadPdf(
    @Param("id") id: string,
    @CurrentUser() actor: AuthUserPayload,
    @Res({ passthrough: true }) response: Response
  ) {
    const file = await this.commissionInvoicesService.generateAdminInvoicePdf(id, actor);

    response.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file.filename}"`,
      "Content-Length": String(file.buffer.length),
      "Cache-Control": "private, no-store"
    });

    return new StreamableFile(file.buffer);
  }



  @Get(":id")
  findOne(
    @Param("id") id: string,
    @CurrentUser() actor: AuthUserPayload
  ) {
    return this.commissionInvoicesService.findAdminInvoice(
      id,
      actor
    );
  }

  @Post(":id/payments")
  recordPayment(
    @Param("id") id: string,
    @Body() dto: RecordCommissionPaymentDto,
    @CurrentUser() actor: AuthUserPayload
  ) {
    return this.commissionInvoicesService.recordPayment(
      id,
      dto,
      actor
    );
  }

  @Patch(":id/cancel")
  cancel(
    @Param("id") id: string,
    @Body() dto: CancelCommissionInvoiceDto,
    @CurrentUser() actor: AuthUserPayload
  ) {
    return this.commissionInvoicesService.cancelInvoice(
      id,
      dto,
      actor
    );
  }
}

@Controller("operators/me/commission-invoices")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("OPERATOR_ADMIN")
export class OperatorCommissionInvoicesController {
  constructor(
    private readonly commissionInvoicesService: CommissionInvoicesService
  ) {}

  @Get()
  listMine(
    @CurrentUser() actor: AuthUserPayload
  ) {
    return this.commissionInvoicesService.listMine(actor);
  }


  @Get(":id/pdf")
  async downloadPdf(
    @Param("id") id: string,
    @CurrentUser() actor: AuthUserPayload,
    @Res({ passthrough: true }) response: Response
  ) {
    const file = await this.commissionInvoicesService.generateMyInvoicePdf(id, actor);

    response.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file.filename}"`,
      "Content-Length": String(file.buffer.length),
      "Cache-Control": "private, no-store"
    });

    return new StreamableFile(file.buffer);
  }



  @Get(":id")
  findMine(
    @Param("id") id: string,
    @CurrentUser() actor: AuthUserPayload
  ) {
    return this.commissionInvoicesService.findMine(
      id,
      actor
    );
  }
}