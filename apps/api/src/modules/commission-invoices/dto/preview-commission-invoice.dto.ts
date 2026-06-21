import { CommissionInvoicePeriodType } from "@prisma/client";
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches
} from "class-validator";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class PreviewCommissionInvoiceDto {
  @IsString()
  @IsNotEmpty()
  operatorId!: string;

  @IsEnum(CommissionInvoicePeriodType)
  periodType!: CommissionInvoicePeriodType;

  @Matches(DATE_ONLY_PATTERN, {
    message: "periodStart must use YYYY-MM-DD format"
  })
  periodStart!: string;

  @Matches(DATE_ONLY_PATTERN, {
    message: "periodEnd must use YYYY-MM-DD format"
  })
  periodEnd!: string;
}