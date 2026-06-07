import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength
} from "class-validator";

export class CreateRouteDto {
  @IsString()
  operatorId!: string;

  @IsString()
  @MinLength(2)
  origin!: string;

  @IsString()
  @MinLength(2)
  destination!: string;

  @IsString()
  @MinLength(2)
  boardingPoint!: string;

  @IsString()
  @MinLength(2)
  dropoffPoint!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedMinutes?: number;

  @IsInt()
  @Min(1)
  basePriceRwf!: number;



  @IsOptional()
  @IsString()
  originStopId?: string;

  @IsOptional()
  @IsString()
  destinationStopId?: string;

  @IsOptional()
  @IsString()
  boardingStopId?: string;

  @IsOptional()
  @IsString()
  dropoffStopId?: string;





}