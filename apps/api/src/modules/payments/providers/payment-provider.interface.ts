export type PaymentProviderName = "MOCK" | "MTN_MOMO" | "AIRTEL_MONEY";

export type ProviderPaymentStatus = "PENDING" | "SUCCESSFUL" | "FAILED";

export type InitiatePaymentInput = {
  bookingId: string;
  phoneNumber: string;
  amountRwf: number;
  description: string;
};

export type InitiatePaymentResult = {
  provider: PaymentProviderName;
  providerReference: string;
  status: ProviderPaymentStatus;
  message: string;
  rawResponse?: unknown;
};

export type VerifyPaymentInput = {
  providerReference: string;
};

export type VerifyPaymentResult = {
  providerReference: string;
  status: ProviderPaymentStatus;
  message: string;
  rawResponse?: unknown;
};

export interface PaymentProvider {
  readonly name: PaymentProviderName;

  initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult>;

  verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult>;
}