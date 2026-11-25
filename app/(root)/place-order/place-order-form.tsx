"use client";

import { useRouter } from "next/navigation";
import { Check, Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createOrder } from "@/lib/actions/order-actions";
import { useFormStatus } from "react-dom";

const PlaceOrderButton = () => {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-black hover:bg-blue-950 text-white"
    >
      {pending ? (
        <Loader className="w-4 h-4 animate-spin mr-2" />
      ) : (
        <Check className="w-4 h-4 mr-2" />
      )}{" "}
      Place Order
    </Button>
  );
};

const PlaceOrderForm = () => {
  const router = useRouter();

  const handleSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();

    const res = await createOrder();

    if (res.success && res.redirectTo) {
      router.push(res.redirectTo);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <PlaceOrderButton />
    </form>
  );
};

export default PlaceOrderForm;
