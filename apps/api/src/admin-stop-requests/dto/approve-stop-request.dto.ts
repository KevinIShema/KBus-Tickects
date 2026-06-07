import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength
} from "class-validator";
import { StopType } from "@prisma/client";

export class ApproveStopRequestDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  canonicalName!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(150)
  displayName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  shortCode?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  province!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  district?: string;

  @IsEnum(StopType)
  type!: StopType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  aliases?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}