import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min
} from "class-validator";
import { Type } from "class-transformer";

export class SearchTripsDto {
  @IsString()
  origin!: string;

  @IsString()
  destination!: string;

  @IsDateString()
  date!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  passengers?: number;
}
