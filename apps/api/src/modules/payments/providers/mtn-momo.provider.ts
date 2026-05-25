import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProvider,
  VerifyPaymentInput,
  VerifyPaymentResult
} from "./payment-provider.interface";

export class MtnMomoProvider implements PaymentProvider {
  readonly name = "MTN_MOMO" as const;

  async initiatePayment(
    _input: InitiatePaymentInput
  ): Promise<InitiatePaymentResult> {
    throw new Error(
      "MTN MoMo provider is not configured yet. Use MOCK provider for MVP."
    );
  }

  async verifyPayment(
    _input: VerifyPaymentInput
  ): Promise<VerifyPaymentResult> {
    throw new Error(
      "MTN MoMo provider is not configured yet. Use MOCK provider for MVP."
    );
  }
}
