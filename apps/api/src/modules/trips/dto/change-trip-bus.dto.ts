import { IsString } from "class-validator";

export class ChangeTripBusDto {
  @IsString()
  busId!: string;
}