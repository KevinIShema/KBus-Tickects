import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  UseGuards
} from "@nestjs/common";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { CreateOperatorPaymentAccountDto } from "./dto/create-operator-payment-account.dto";
import { PaymentsService } from "./payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /**
   * Public MTN MoMo callback endpoint.
   *
   * MTN cannot call JWT-protected endpoints, so this route must stay public.
   * The service does not trust the callback blindly; it verifies the provider
   * status with MTN before issuing any ticket.
   */
  @Post("mtn/callback")
  handleMtnCallback(
    @Body() body: unknown,
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Query() query: Record<string, string | string[] | undefined>
  ) {
    return this.paymentsService.handleMtnCallback({ body, headers, query });
  }

  @Get("operator/accounts")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN", "TRIP_STAFF")
  findMyOperatorPaymentAccounts(@CurrentUser() user: AuthUserPayload) {
    return this.paymentsService.findMyOperatorPaymentAccounts(user);
  }

  @Post("operator/accounts")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN")
  createMyOperatorPaymentAccount(
    @Body() dto: CreateOperatorPaymentAccountDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.createMyOperatorPaymentAccount(dto, user);
  }

  @Post(":paymentId/verify")
  @UseGuards(JwtAuthGuard)
  verifyPayment(
    @Param("paymentId") paymentId: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.verifyAndCompletePayment(paymentId, user);
  }

  @Get(":paymentId/status")
  @UseGuards(JwtAuthGuard)
  getPaymentStatus(
    @Param("paymentId") paymentId: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.getPaymentStatus(paymentId, user);
  }

  @Patch("operator/accounts/:id/default")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN")
  setDefaultOperatorPaymentAccount(
    @Param("id") id: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.setDefaultOperatorPaymentAccount(id, user);
  }

  @Delete("operator/accounts/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("OPERATOR_ADMIN")
  deactivateOperatorPaymentAccount(
    @Param("id") id: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.deactivateOperatorPaymentAccount(id, user);
  }
}
