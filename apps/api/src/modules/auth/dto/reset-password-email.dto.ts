import { IsString, MinLength } from "class-validator";

export class ResetPasswordEmailDto {
  @IsString()
  token!: string;

  @IsString()
  @MinLength(8)
  newPassword!: string;
}