import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProvider,
  VerifyPaymentInput,
  VerifyPaymentResult
} from "./payment-provider.interface";

export class AirtelMoneyProvider implements PaymentProvider {
  readonly name = "AIRTEL_MONEY" as const;

  async initiatePayment(
    _input: InitiatePaymentInput
  ): Promise<InitiatePaymentResult> {
    throw new Error(
      "Airtel Money provider is not configured yet. Use MOCK provider for MVP."
    );
  }

  async verifyPayment(
    _input: VerifyPaymentInput
  ): Promise<VerifyPaymentResult> {
    throw new Error(
      "Airtel Money provider is not configured yet. Use MOCK provider for MVP."
    );
  }
}
