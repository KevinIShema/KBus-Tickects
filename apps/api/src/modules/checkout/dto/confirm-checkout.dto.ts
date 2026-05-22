import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class ConfirmCheckoutDto {
  @IsString()
  seatHoldId: string;

  @IsString()
  @MinLength(2)
  passengerName: string;

  @IsString()
  phoneNumber: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
