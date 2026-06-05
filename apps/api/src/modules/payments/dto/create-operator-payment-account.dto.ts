import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";

export class CreateOperatorPaymentAccountDto {
  @IsString()
  provider: string;

  @IsIn([
    "MOMO_PHONE",
    "MOMO_MERCHANT_CODE",
    "BANK_ACCOUNT",
    "PROVIDER_SUB_MERCHANT",
    "MANUAL_REFERENCE"
  ])
  accountType:
    | "MOMO_PHONE"
    | "MOMO_MERCHANT_CODE"
    | "BANK_ACCOUNT"
    | "PROVIDER_SUB_MERCHANT"
    | "MANUAL_REFERENCE";

  @IsOptional()
  @IsString()
  accountName?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  merchantCode?: string;

  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  bankAccountNo?: string;

  @IsOptional()
  @IsString()
  subMerchantId?: string;

  @IsOptional()
  @IsString()
  manualReference?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}