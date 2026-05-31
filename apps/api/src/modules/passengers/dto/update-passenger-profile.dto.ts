import { IsEmail, IsOptional, IsString, Matches } from "class-validator";

export class UpdatePassengerProfileDto {
  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @Matches(/^\d{10}$/, {
    message: "Phone number must be exactly 10 digits."
  })
  phoneNumber?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}