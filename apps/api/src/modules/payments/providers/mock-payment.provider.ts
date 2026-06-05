// 


import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProvider,
  VerifyPaymentInput,
  VerifyPaymentResult
} from "./payment-provider.interface";

export class MockPaymentProvider implements PaymentProvider {
  readonly name = "MOCK" as const;

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentResult> {
    return {
      provider: this.name,
      providerReference: `MOCK-PAY-${input.bookingId}-${Date.now()}`,
      status: "SUCCESSFUL",
      message: "Mock payment completed successfully.",
      rawResponse: {
        bookingId: input.bookingId,
        phoneNumber: input.phoneNumber,
        amountRwf: input.amountRwf
      }
    };
  }

  async verifyPayment(
    input: VerifyPaymentInput
  ): Promise<VerifyPaymentResult> {
    return {
      providerReference: input.providerReference,
      status: "SUCCESSFUL",
      message: "Mock payment verified successfully.",
      rawResponse: {
        providerReference: input.providerReference
      }
    };
  }
}