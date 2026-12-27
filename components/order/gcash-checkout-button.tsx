"use client";

import { createGcashPaymentSession } from "@/lib/actions/order-actions";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

interface GcashCheckoutButtonProps {
  orderId: string;
  disabled?: boolean;
}

const GcashCheckoutButton = ({
  orderId,
  disabled = false,
}: GcashCheckoutButtonProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handlePay = () => {
    setError(null);
    startTransition(async () => {
      try {
        const { checkoutUrl } = await createGcashPaymentSession(orderId);
        router.push(checkoutUrl);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to start Gcash checkout",
        );
      }
    });
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled || isPending}
        onClick={handlePay}
        className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isPending ? "Redirecting to GCash..." : "Pay with GCash"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default GcashCheckoutButton;
