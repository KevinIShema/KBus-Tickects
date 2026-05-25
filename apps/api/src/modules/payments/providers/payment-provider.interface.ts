export type PaymentProviderName = "MOCK" | "MTN_MOMO" | "AIRTEL_MONEY";

export type InitiatePaymentInput = {
  bookingId: string;
  phoneNumber: string;
  amountRwf: number;
  description: string;
};

export type InitiatePaymentResult = {
  provider: PaymentProviderName;
  providerReference: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  message: string;
};

export type VerifyPaymentInput = {
  providerReference: string;
};

export type VerifyPaymentResult = {
  providerReference: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  message: string;
};

export interface PaymentProvider {
  readonly name: PaymentProviderName;

  initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult>;

  verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult>;
}
