import { IsDateString, IsInt, IsString, Min } from "class-validator";

export class CreateTripDto {
  @IsString()
  operatorId: string;

  @IsString()
  routeId: string;

  @IsString()
  busId: string;

  @IsDateString()
  departureTime: string;

  @IsDateString()
  bookingClosesAt: string;

  @IsInt()
  @Min(1)
  priceRwf: number;
}
