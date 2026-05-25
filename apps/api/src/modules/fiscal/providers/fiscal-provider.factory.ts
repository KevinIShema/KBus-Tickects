import { FiscalProvider, FiscalProviderName } from "./fiscal-provider.interface";
import { MockEbmProvider } from "./mock-ebm.provider";
import { RraEbmProvider } from "./rra-ebm.provider";

export function createFiscalProvider(
  providerName: FiscalProviderName
): FiscalProvider {
  if (providerName === "RRA_EBM") {
    return new RraEbmProvider();
  }

  return new MockEbmProvider();
}