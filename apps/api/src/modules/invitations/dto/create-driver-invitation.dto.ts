import { IsEmail, IsOptional, IsString } from "class-validator";

export class CreateDriverInvitationDto {
  @IsString()
  fullName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;
}
