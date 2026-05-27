import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min
} from "class-validator";
import { TripStatus } from "@prisma/client";

export class UpdateTripDto {
  @IsOptional()
  @IsString()
  routeId?: string;

  @IsOptional()
  @IsString()
  busId?: string;

  @IsOptional()
  @IsDateString()
  departureTime?: string;

  @IsOptional()
  @IsDateString()
  bookingClosesAt?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  priceRwf?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @IsOptional()
  @IsEnum(TripStatus)
  status?: TripStatus;
}