import { IsArray, IsInt, IsOptional, IsString, Min } from "class-validator";

export class CreateBusDto {
  @IsString()
  operatorId: string;

  @IsString()
  plateNumber: string;

  @IsInt()
  @Min(1)
  capacity: number;

  @IsOptional()
  @IsString()
  busType?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];
}
