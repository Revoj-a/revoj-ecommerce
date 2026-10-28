"use client";

import { CartItem } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useToast } from "@/components/shared/header/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { addItemToCart } from "@/lib/actions/cart-actions";

interface CartItemProps {
  item: CartItem;
}

const AddToCart = ({ item }: CartItemProps) => {
  const router = useRouter();
  const { toast } = useToast();

  const handleAddToCart = async () => {
    const res = await addItemToCart(item);

    if (!res.success) {
      toast({
        variant: "destructive",
        description: res.message,
      });
      return;
    }

    toast({
      description: `${item.name} added to cart`,
      action: (
        <ToastAction
          render={
            <Button
              variant="ghost"
              size="sm"
              className="text-white bg-black hover:bg-gray-800 hover:text-white"
              onClick={() => router.push("/cart")}
            >
              Go To Cart
            </Button>
          }
        />
      ),
    });
  };

  return (
    <Button className="w-full" type="button" onClick={handleAddToCart}>
      <Plus /> Add To Cart
    </Button>
  );
};

export default AddToCart;
