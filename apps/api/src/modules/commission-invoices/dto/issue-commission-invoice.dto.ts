import {
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength
} from "class-validator";
import { PreviewCommissionInvoiceDto } from "./preview-commission-invoice.dto";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class IssueCommissionInvoiceDto extends PreviewCommissionInvoiceDto {
  @Matches(DATE_ONLY_PATTERN, {
    message: "dueDate must use YYYY-MM-DD format"
  })
  dueDate!: string;

  @IsOptional()
  @IsBoolean()
  sendEmail?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}