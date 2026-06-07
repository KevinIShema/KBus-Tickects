import {
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  MinLength
} from "class-validator";

export class CreateOperatorStopRequestDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  requestedName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  requestedProvince?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  requestedDistrict?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requestedAliases?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  requestedNote?: string;
}