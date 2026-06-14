export type FiscalProviderName = "MOCK_EBM" | "RRA_EBM";

export type IssueFiscalDocumentInput = {
  bookingId: string;
  operatorId?: string | null;
  documentType: string;
  sellerName: string;
  sellerTin: string;
  buyerName?: string | null;
  buyerTin?: string | null;
  grossAmountRwf: number;
  taxCategory: string;
};

export type IssueFiscalDocumentResult = {
  provider: FiscalProviderName;
  invoiceNumber: string;
  verificationCode: string;
  status: "ISSUED" | "FAILED";
  message: string;
};

export interface FiscalProvider {
  readonly name: FiscalProviderName;

  issueDocument(
    input: IssueFiscalDocumentInput
  ): Promise<IssueFiscalDocumentResult>;
}