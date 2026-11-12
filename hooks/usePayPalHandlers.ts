"use client";

import { useToast } from "@/components/shared/header/hooks/use-toast";
import {
  approvePaypalOrder,
  createPayPalOrder,
} from "@/lib/actions/order-actions";
import { usePayPalScriptReducer } from "@paypal/react-paypal-js";

export const PrintLoadingState = () => {
  const [{ isPending, isRejected }] = usePayPalScriptReducer();

  let status = "";

  if (isPending) {
    status = "Loading PayPal";
  } else if (isRejected) {
    status = "Error Loading PayPal";
  }
  return status;
};

export const usePayPalHandlers = (orderId: string) => {
  const { toast } = useToast();

  const handleCreatePayPalOrder = async () => {
    const res = await createPayPalOrder(orderId);

    if (!res.success) {
      toast({
        variant: "destructive",
        description: res.message,
      });
    }

    return res.data;
  };

  const handleApprovePayPalOrder = async (data: { orderID: string }) => {
    const res = await approvePaypalOrder(orderId, data);

    toast({
      variant: res.success ? "default" : "destructive",
      description: res.message,
    });
  };

  return { handleCreatePayPalOrder, handleApprovePayPalOrder };
};
