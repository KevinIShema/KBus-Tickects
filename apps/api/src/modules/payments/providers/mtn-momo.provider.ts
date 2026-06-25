import {
  InitiatePaymentInput,
  InitiatePaymentResult,
  PaymentProvider,
  VerifyPaymentInput,
  VerifyPaymentResult
} from "./payment-provider.interface";

type MtnTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

type MtnRequestToPayStatus = {
  amount?: string;
  currency?: string;
  financialTransactionId?: string;
  externalId?: string;
  payer?: {
    partyIdType?: string;
    partyId?: string;
  };
  payerMessage?: string;
  payeeNote?: string;
  status?: string;
  reason?: string;
};

export class MtnMomoProvider implements PaymentProvider {
  readonly name = "MTN_MOMO" as const;

  private readonly baseUrl =
    process.env.MTN_MOMO_BASE_URL || "https://sandbox.momodeveloper.mtn.com";

  private readonly subscriptionKey =
    process.env.MTN_MOMO_COLLECTION_SUBSCRIPTION_KEY || "";

  private readonly apiUser = process.env.MTN_MOMO_API_USER || "";

  private readonly apiKey = process.env.MTN_MOMO_API_KEY || "";

  private readonly targetEnvironment =
    process.env.MTN_MOMO_TARGET_ENVIRONMENT || "sandbox";

  private readonly sandboxCurrency =
    process.env.MTN_MOMO_SANDBOX_CURRENCY || "EUR";

  /**
   * Full public HTTPS endpoint, for example:
   * https://kbus-api-staging.onrender.com/payments/mtn/callback
   */
  private readonly callbackUrl = process.env.MTN_MOMO_CALLBACK_URL || "";

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentResult> {
    this.assertConfigured();

    const providerReference = crypto.randomUUID();
    const accessToken = await this.getAccessToken();

    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      "X-Reference-Id": providerReference,
      "X-Target-Environment": this.targetEnvironment,
      "Ocp-Apim-Subscription-Key": this.subscriptionKey,
      "Content-Type": "application/json"
    };

    const callbackUrl = this.buildCallbackUrl(providerReference, input.bookingId);

    if (callbackUrl) {
      headers["X-Callback-Url"] = callbackUrl;
    }

    const response = await fetch(
      `${this.baseUrl}/collection/v1_0/requesttopay`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          amount: this.getProviderAmount(input.amountRwf),
          currency: this.getProviderCurrency(),
          externalId: input.bookingId,
          payer: {
            partyIdType: "MSISDN",
            partyId: this.normalizePhone(input.phoneNumber)
          },
          payerMessage: input.description.slice(0, 160),
          payeeNote: input.description.slice(0, 160)
        })
      }
    );

    const rawText = await response.text();
    const rawResponse = this.safeParseJson(rawText);

    if (!response.ok && response.status !== 202) {
      return {
        provider: this.name,
        providerReference,
        status: "FAILED",
        message: `MTN MoMo request-to-pay failed with status ${response.status}`,
        rawResponse
      };
    }

    return {
      provider: this.name,
      providerReference,
      status: "PENDING",
      message: "MTN MoMo payment request sent. Waiting for payer approval.",
      rawResponse: rawResponse || { accepted: true }
    };
  }

  async verifyPayment(input: VerifyPaymentInput): Promise<VerifyPaymentResult> {
    this.assertConfigured();

    const accessToken = await this.getAccessToken();

    const response = await fetch(
      `${this.baseUrl}/collection/v1_0/requesttopay/${input.providerReference}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "X-Target-Environment": this.targetEnvironment,
          "Ocp-Apim-Subscription-Key": this.subscriptionKey
        }
      }
    );

    const rawText = await response.text();
    const raw = this.safeParseJson(rawText) as MtnRequestToPayStatus;

    if (!response.ok) {
      return {
        providerReference: input.providerReference,
        status: "FAILED",
        message: `MTN MoMo status check failed with status ${response.status}`,
        rawResponse: raw
      };
    }

    return {
      providerReference: input.providerReference,
      status: this.mapMtnStatus(raw.status),
      message: raw.reason || `MTN MoMo status: ${raw.status || "UNKNOWN"}`,
      rawResponse: raw
    };
  }

  private async getAccessToken() {
    const credentials = Buffer.from(`${this.apiUser}:${this.apiKey}`).toString(
      "base64"
    );

    const response = await fetch(`${this.baseUrl}/collection/token/`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Ocp-Apim-Subscription-Key": this.subscriptionKey,
        "X-Target-Environment": this.targetEnvironment
      }
    });

    const rawText = await response.text();

    if (!response.ok) {
      throw new Error(
        `MTN MoMo token request failed with status ${response.status}: ${rawText}`
      );
    }

    const token = this.safeParseJson(rawText) as MtnTokenResponse;

    if (!token.access_token) {
      throw new Error("MTN MoMo token response did not include access_token");
    }

    return token.access_token;
  }

  private mapMtnStatus(status?: string): "PENDING" | "SUCCESSFUL" | "FAILED" {
    if (status === "SUCCESSFUL") return "SUCCESSFUL";
    if (status === "FAILED") return "FAILED";
    if (status === "REJECTED") return "FAILED";
    if (status === "TIMEOUT") return "FAILED";

    return "PENDING";
  }

  private normalizePhone(phoneNumber: string) {
    const digits = phoneNumber.replace(/\D/g, "");

    if (digits.startsWith("250")) {
      return digits;
    }

    if (digits.startsWith("0")) {
      return `250${digits.slice(1)}`;
    }

    return digits;
  }


  private buildCallbackUrl(providerReference: string, bookingId: string) {
    if (!this.callbackUrl) return null;

    try {
      const url = new URL(this.callbackUrl);
      url.searchParams.set("providerReference", providerReference);
      url.searchParams.set("bookingId", bookingId);
      return url.toString();
    } catch {
      const separator = this.callbackUrl.includes("?") ? "&" : "?";

      return `${this.callbackUrl}${separator}providerReference=${encodeURIComponent(
        providerReference
      )}&bookingId=${encodeURIComponent(bookingId)}`;
    }
  }

  private getProviderAmount(amountRwf: number) {
    if (this.targetEnvironment === "sandbox") {
      return "1";
    }

    return String(amountRwf);
  }

  private getProviderCurrency() {
    if (this.targetEnvironment === "sandbox") {
      return this.sandboxCurrency;
    }

    return "RWF";
  }

  private safeParseJson(value: string) {
    if (!value) return null;

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  private assertConfigured() {
    const missing = [
      ["MTN_MOMO_COLLECTION_SUBSCRIPTION_KEY", this.subscriptionKey],
      ["MTN_MOMO_API_USER", this.apiUser],
      ["MTN_MOMO_API_KEY", this.apiKey]
    ].filter(([, value]) => !value);

    if (missing.length > 0) {
      throw new Error(
        `Missing MTN MoMo configuration: ${missing
          .map(([key]) => key)
          .join(", ")}`
      );
    }
  }
}