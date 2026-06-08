import { IsEmail, IsString } from "class-validator";

export class CreateOperatorAdminInvitationDto {
  @IsString()
  operatorId!: string;

  @IsString()
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  phoneNumber!: string;
}