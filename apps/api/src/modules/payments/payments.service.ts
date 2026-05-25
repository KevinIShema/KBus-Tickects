import { Injectable } from "@nestjs/common";
import { createPaymentProvider } from "./providers/payment-provider.factory";
import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProviderName,
  VerifyPaymentInput,
  VerifyPaymentResult
} from "./providers/payment-provider.interface";

@Injectable()
export class PaymentsService {
  private readonly providerName =
    (process.env.PAYMENT_PROVIDER as PaymentProviderName | undefined) || "MOCK";

  private readonly provider = createPaymentProvider(this.providerName);

  initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    return this.provider.initiatePayment(input);
  }

  verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult> {
    return this.provider.verifyPayment(input);
  }

  getActiveProviderName() {
    return this.provider.name;
  }
}
