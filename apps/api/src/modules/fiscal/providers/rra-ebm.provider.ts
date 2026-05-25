import {
  FiscalProvider,
  IssueFiscalDocumentInput,
  IssueFiscalDocumentResult
} from "./fiscal-provider.interface";

export class RraEbmProvider implements FiscalProvider {
  readonly name = "RRA_EBM" as const;

  async issueDocument(
    _input: IssueFiscalDocumentInput
  ): Promise<IssueFiscalDocumentResult> {
    throw new Error(
      "RRA EBM provider is not configured yet. Use MOCK_EBM provider for MVP."
    );
  }
}