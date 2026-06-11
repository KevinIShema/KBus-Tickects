import { Injectable } from "@nestjs/common";
import { createFiscalProvider } from "./providers/fiscal-provider.factory";
import {
  FiscalProviderName,
  IssueFiscalDocumentInput,
  IssueFiscalDocumentResult
} from "./providers/fiscal-provider.interface";

@Injectable()
export class FiscalService {
  private readonly providerName =
    (process.env.FISCAL_PROVIDER as FiscalProviderName | undefined) ||
    "MOCK_EBM";

  private readonly provider = createFiscalProvider(this.providerName);

  issueDocument(
    input: IssueFiscalDocumentInput
  ): Promise<IssueFiscalDocumentResult> {
    return this.provider.issueDocument(input);
  }

  getActiveProviderName() {
    return this.provider.name;
  }
}