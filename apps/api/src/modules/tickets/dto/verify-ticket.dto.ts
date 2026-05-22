import { IsString, MinLength } from "class-validator";

export class VerifyTicketDto {
  @IsString()
  @MinLength(3)
  ticketRef: string;
}
