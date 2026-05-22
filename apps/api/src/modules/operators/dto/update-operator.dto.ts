import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class UpdateOperatorDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  legalName?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  tradingName?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  tin?: string;

  @IsOptional()
  @IsString()
  ruraLicenseNo?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
