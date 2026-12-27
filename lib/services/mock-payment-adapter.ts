// PayMongo API's needs to activate before getting the secret key, instead of using it returning
// a local Next.js route that acts like a hosted GCash checkout page

import {
  CreateCheckoutInput,
  CreateCheckoutResult,
  PaymentProviderAdapter,
} from "./payment-service";

export const mockPaymentAdapter: PaymentProviderAdapter = {
  async createCheckoutSession({
    orderId,
    amountPhp,
    successUrl,
    cancelUrl,
  }: CreateCheckoutInput): Promise<CreateCheckoutResult> {
    const providerSessionId = `mock_gcash_${orderId}_${Date.now()}`;
    const params = new URLSearchParams({
      orderId,
      sessionId: providerSessionId,
      amount: String(amountPhp),
      successUrl,
      cancelUrl,
    });

    return {
      providerSessionId,
      checkoutUrl: `/mock-checkout/gcash?${params.toString()}`,
    };
  },
};
