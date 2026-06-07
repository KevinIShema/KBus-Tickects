import { IsString, MaxLength } from "class-validator";

export class MarkStopRequestDuplicateDto {
  @IsString()
  existingStopId!: string;

  @IsString()
  @MaxLength(500)
  adminNote!: string;
}