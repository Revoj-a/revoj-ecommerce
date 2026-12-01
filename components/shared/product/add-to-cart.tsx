"use client";

import { Cart, CartItem } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Plus, Minus, Loader2 } from "lucide-react";
import { useToast } from "@/components/shared/header/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { addItemToCart, removeItemFromCart } from "@/lib/actions/cart-actions";
import { useTransition } from "react";
import { ROUTES } from "@/lib/routes";

interface CartItemProps {
  cart?: Cart;
  item: CartItem;
}

const AddToCart = ({ cart, item }: CartItemProps) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const existItem = cart?.items.find((x) => x.productId === item.productId);

  const handleAddToCart = async () => {
    startTransition(async () => {
      const res = await addItemToCart(item);

      if (!res.success) {
        toast({
          variant: "destructive",
          description: res.message,
        });
        return;
      }

      toast({
        description: res.message,
        action: (
          <ToastAction
            render={
              <Button
                variant="ghost"
                size="sm"
                className="text-white bg-black hover:bg-gray-800 hover:text-white"
                onClick={() => router.push(ROUTES.cart)}
              >
                Go To Cart
              </Button>
            }
          />
        ),
      });
    });
  };

  const handleRemoveFromCart = async () => {
    startTransition(async () => {
      const res = await removeItemFromCart(item.productId);

      toast({
        variant: res.success ? "default" : "destructive",
        description: res.message,
      });
    });
  };

  return existItem ? (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        className="bg-black hover:bg-blue-950 text-white"
        size="icon"
        disabled={isPending}
        onClick={handleRemoveFromCart}
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Minus className="w-4 h-4" />
        )}
      </Button>
      <span className="px-2 font-medium">{existItem.qty}</span>
      <Button
        type="button"
        variant="outline"
        className="bg-black hover:bg-blue-950 text-white"
        size="icon"
        disabled={isPending}
        onClick={handleAddToCart}
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Plus className="w-4 h-4" />
        )}
      </Button>
    </div>
  ) : (
    <Button
      className="w-full bg-black hover:bg-blue-950 text-white"
      type="button"
      disabled={isPending}
      onClick={handleAddToCart}
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
      ) : (
        <Plus className="mr-2" />
      )}
      Add To Cart
    </Button>
  );
};

export default AddToCart;
