import { AirtelMoneyProvider } from "./airtel-money.provider";
import { MockPaymentProvider } from "./mock-payment.provider";
import { MtnMomoProvider } from "./mtn-momo.provider";
import { PaymentProvider, PaymentProviderName } from "./payment-provider.interface";

export function createPaymentProvider(
  providerName: PaymentProviderName
): PaymentProvider {
  if (providerName === "MTN_MOMO") {
    return new MtnMomoProvider();
  }

  if (providerName === "AIRTEL_MONEY") {
    return new AirtelMoneyProvider();
  }

  return new MockPaymentProvider();
}
