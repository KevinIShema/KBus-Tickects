import { IsString, MinLength } from "class-validator";

export class CancelTripDto {
  @IsString()
  @MinLength(3)
  reason!: string;
}