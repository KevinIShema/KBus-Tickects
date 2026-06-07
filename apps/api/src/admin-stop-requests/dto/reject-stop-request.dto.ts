import { IsOptional, IsString, MaxLength } from "class-validator";

export class RejectStopRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}