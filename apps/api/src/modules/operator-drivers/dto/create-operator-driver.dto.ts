import { IsEmail, IsOptional, IsString, MinLength } from "class-validator";

export class CreateOperatorDriverDto {
  @IsString()
  fullName: string;

  @IsString()
  phoneNumber: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
