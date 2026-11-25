"use client";

import { useTransition } from "react";
import { useToast } from "../header/hooks/use-toast";
import { Button } from "@/components/ui/button";

type ActionResponse = {
  success: boolean;
  message: string;
};

interface OrderStatusActionButtonProps {
  orderId: string;
  label: string;
  pendingLabel?: string;
  action: (orderId: string) => Promise<ActionResponse>;
}

const OrderStatusActionButton = ({
  orderId,
  label,
  pendingLabel = "processing...",
  action,
}: OrderStatusActionButtonProps) => {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleClick = () => {
    startTransition(async () => {
      const res = await action(orderId);
      toast({
        variant: res.success ? "default" : "destructive",
        description: res.message,
      });
    });
  };

  return (
    <Button
      type="button"
      disabled={isPending}
      onClick={handleClick}
      className="w-full bg-black hover:bg-blue-950 text-white"
    >
      {isPending ? pendingLabel : label}
    </Button>
  );
};

export default OrderStatusActionButton;
