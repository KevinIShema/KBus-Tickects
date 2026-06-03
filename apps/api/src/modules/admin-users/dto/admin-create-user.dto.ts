import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from "class-validator";

export enum AdminCreateUserRole {
  PLATFORM_ADMIN = "PLATFORM_ADMIN",
  OPERATOR_ADMIN = "OPERATOR_ADMIN",
  TRIP_STAFF = "TRIP_STAFF",
  DRIVER = "DRIVER"
}

export class AdminCreateUserDto {
  @IsString()
  fullName: string;

  @IsString()
  phoneNumber: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(AdminCreateUserRole)
  role: AdminCreateUserRole;

  @IsOptional()
  @IsString()
  operatorId?: string;
}
