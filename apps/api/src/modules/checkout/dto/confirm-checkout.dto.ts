import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class ConfirmCheckoutDto {
  @IsString()
  seatHoldId: string;

  @IsString()
  @MinLength(2)
  passengerName: string;

  /**
   * Backward-compatible field currently used by the passenger app.
   * It may be sent as the payment phone number from the checkout screen.
   * If omitted, KBUS falls back to the logged-in passenger account phone.
   */
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  /**
   * Preferred explicit field for the MoMo number that should receive
   * the MTN RequestToPay prompt. This can be different from the
   * logged-in passenger account/contact number.
   */
  @IsOptional()
  @IsString()
  paymentPhoneNumber?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
