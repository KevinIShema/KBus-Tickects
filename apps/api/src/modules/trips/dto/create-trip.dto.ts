import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min
} from "class-validator";

export class CreateTripDto {
  @IsString()
  operatorId!: string;

  @IsString()
  routeId!: string;

  @IsString()
  busId!: string;

  @IsDateString()
  departureTime!: string;

  @IsDateString()
  bookingClosesAt!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  priceRwf?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;
}