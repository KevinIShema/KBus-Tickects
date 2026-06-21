import { CommissionInvoiceStatus } from "@prisma/client";
import {
  IsEnum,
  IsOptional,
  IsString,
  Matches
} from "class-validator";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class ListCommissionInvoicesQueryDto {
  @IsOptional()
  @IsString()
  operatorId?: string;

  @IsOptional()
  @IsEnum(CommissionInvoiceStatus)
  status?: CommissionInvoiceStatus;

  @IsOptional()
  @Matches(DATE_ONLY_PATTERN, {
    message: "from must use YYYY-MM-DD format"
  })
  from?: string;

  @IsOptional()
  @Matches(DATE_ONLY_PATTERN, {
    message: "to must use YYYY-MM-DD format"
  })
  to?: string;
}