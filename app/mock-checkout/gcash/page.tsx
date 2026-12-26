import MockGcashCheckoutCard from "@/components/order/mock-gcash-checkout-card";

interface MockGcashPageProps {
  searchParams: Promise<{
    orderId?: string;
    sessionId?: string;
    amount?: string;
    successUrl?: string;
    cancelUrl?: string;
  }>;
}

const MockGcashPage = async ({ searchParams }: MockGcashPageProps) => {
  const params = await searchParams;
  const orderId = params.orderId ?? "";
  const sessionId = params.sessionId ?? "";
  const amountPhp = Number(params.amount ?? 0);
  const successUrl = params.successUrl ?? "/";
  const cancelUrl = params.cancelUrl ?? "/";

  if (!orderId || !sessionId || Number.isNaN(amountPhp)) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p className="text-sm text-red-600">Invalid mock checkout session.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <MockGcashCheckoutCard
        orderId={orderId}
        sessionId={sessionId}
        amountPhp={amountPhp}
        successUrl={successUrl}
        cancelUrl={cancelUrl}
      />
    </main>
  );
};

export default MockGcashPage;
