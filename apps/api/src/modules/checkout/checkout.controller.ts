import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import type { AuthUserPayload } from "../../common/types/auth-user-payload";
import { CheckoutService } from "./checkout.service";
import { ConfirmCheckoutDto } from "./dto/confirm-checkout.dto";

@Controller("checkout")
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post("confirm")
  @UseGuards(JwtAuthGuard)
  confirm(
    @Body() dto: ConfirmCheckoutDto,
    @CurrentUser() user: AuthUserPayload
  ) {
    return this.checkoutService.confirm(dto, user);
  }
}