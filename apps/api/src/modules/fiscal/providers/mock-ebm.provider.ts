import {
  FiscalProvider,
  IssueFiscalDocumentInput,
  IssueFiscalDocumentResult
} from "./fiscal-provider.interface";

export class MockEbmProvider implements FiscalProvider {
  readonly name = "MOCK_EBM" as const;

  async issueDocument(
    input: IssueFiscalDocumentInput
  ): Promise<IssueFiscalDocumentResult> {
    const timestamp = Date.now();

    return {
      provider: this.name,
      invoiceNumber: `MOCK-EBM-${input.bookingId}-${timestamp}`,
      verificationCode: `VERIFY-${timestamp}`,
      status: "ISSUED",
      message: "Mock EBM document issued successfully."
    };
  }
}