import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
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
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get("operator/accounts")
  @Roles("OPERATOR_ADMIN", "TRIP_STAFF")
  findMyOperatorPaymentAccounts(@CurrentUser() user: AuthUserPayload) {
    return this.paymentsService.findMyOperatorPaymentAccounts(user);
  }

  @Post("operator/accounts")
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
  async getPaymentStatus(
    @Param("paymentId") paymentId: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.getPaymentStatus(paymentId, user);
  }






  @Patch("operator/accounts/:id/default")
  @Roles("OPERATOR_ADMIN")
  setDefaultOperatorPaymentAccount(
    @Param("id") id: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.setDefaultOperatorPaymentAccount(id, user);
  }

  @Delete("operator/accounts/:id")
  @Roles("OPERATOR_ADMIN")
  deactivateOperatorPaymentAccount(
    @Param("id") id: string,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.paymentsService.deactivateOperatorPaymentAccount(id, user);
  }
}