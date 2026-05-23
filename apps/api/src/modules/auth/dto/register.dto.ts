import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from "class-validator";

export enum RegisterRole {
  PASSENGER = "PASSENGER",
  DRIVER = "DRIVER",
  OPERATOR_ADMIN = "OPERATOR_ADMIN",
  PLATFORM_ADMIN = "PLATFORM_ADMIN"
}

export class RegisterDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  @IsString()
  phoneNumber: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(RegisterRole)
  role: RegisterRole;

  @IsOptional()
  @IsString()
  operatorId?: string;
}
