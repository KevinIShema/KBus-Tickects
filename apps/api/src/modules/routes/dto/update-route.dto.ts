import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength
} from "class-validator";

export class UpdateRouteDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  origin?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  destination?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  boardingPoint?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  dropoffPoint?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  basePriceRwf?: number;
}