import { CommissionPaymentMethod } from "@prisma/client";
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min
} from "class-validator";

export class RecordCommissionPaymentDto {
  @IsInt()
  @Min(1)
  amountRwf!: number;

  @IsEnum(CommissionPaymentMethod)
  method!: CommissionPaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsOptional()
  @IsDateString()
  receivedAt?: string;
}