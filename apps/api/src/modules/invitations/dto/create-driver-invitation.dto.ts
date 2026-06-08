import { IsEmail, IsIn, IsOptional, IsString } from "class-validator";

export class CreateDriverInvitationDto {
  @IsString()
  fullName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsIn([
    "DRIVER",
    "TRIP_STAFF",
    "OPERATOR_ADMIN"
  ])
  role?: "DRIVER" | "TRIP_STAFF" | "OPERATOR_ADMIN";
}