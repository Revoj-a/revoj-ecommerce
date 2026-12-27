"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

interface MockGcashCheckoutCardProps {
  orderId: string;
  sessionId: string;
  amountPhp: number;
  successUrl: string;
  cancelUrl: string;
}

const MockGcashCheckoutCard = ({
  orderId,
  sessionId,
  amountPhp,
  successUrl,
  cancelUrl,
}: MockGcashCheckoutCardProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSimulatePaid = () => {
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/webhooks/mock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.NEXT_PUBLIC_MOCK_WEBHOOK_SECRET
            ? {
                "x-mock-webhook-secret":
                  process.env.NEXT_PUBLIC_MOCK_WEBHOOK_SECRET,
              }
            : {}),
        },
        body: JSON.stringify({ orderId, sessionId, status: "PAID" }),
      });

      if (!res.ok) {
        setError("Webhook simulation failed. Check server logs.");
        return;
      }

      router.push(successUrl);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4 rounded-lg border p-6">
      <div>
        <p className="text-xs font-medium uppercase text-blue-600">
          GCash Sandbox
        </p>
        <h1 className="text-xl font-semibold">Order #{orderId}</h1>
        <p className="mt-1 text-2xl font-bold">
          ₱ {amountPhp.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={handleSimulatePaid}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? "Confirming payment..." : "Confirm GCash Payment"}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => router.push(cancelUrl)}
          className="rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          Cancel / Return to Order
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default MockGcashCheckoutCard;
