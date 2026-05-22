import { IsDateString, IsInt, IsOptional, IsString, Min } from "class-validator";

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
  @IsString()
  status?: string;
}
