import { Body, Controller, Post } from "@nestjs/common";
import { CheckoutService } from "./checkout.service";
import { ConfirmCheckoutDto } from "./dto/confirm-checkout.dto";

@Controller("checkout")
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post("confirm")
  confirm(@Body() dto: ConfirmCheckoutDto) {
    return this.checkoutService.confirm(dto);
  }
}
