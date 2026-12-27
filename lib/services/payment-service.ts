import { mockPaymentAdapter } from "./mock-payment-adapter";

export interface CreateCheckoutInput {
  orderId: string;
  amountPhp: number;
  successUrl: string;
  cancelUrl: string;
}

export interface CreateCheckoutResult {
  providerSessionId: string;
  checkoutUrl: string;
}

export interface PaymentProviderAdapter {
  createCheckoutSession(
    input: CreateCheckoutInput,
  ): Promise<CreateCheckoutResult>;
}

export function getPaymentProvider(): PaymentProviderAdapter {
  // switch to process.env.PAYMENT_PROVIDER when ready for live PayMongo
  return mockPaymentAdapter;
}
