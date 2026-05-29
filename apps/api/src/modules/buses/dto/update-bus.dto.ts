import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength
} from "class-validator";

export class UpdateBusDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  plateNumber?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @IsOptional()
  @IsString()
  @MinLength(2)
  busType?: string;

  @IsOptional()
  @IsString()
  amenities?: string;
}