"use client";

import { CartItem } from "@/lib/validators";
import { useToast } from "../header/hooks/use-toast";
import { useTransition } from "react";
import { addItemToCart, removeItemFromCart } from "@/lib/actions/cart-actions";
import { TableCell, TableRow } from "@/components/ui/table";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Loader, Minus, Plus } from "lucide-react";
import { ROUTES } from "@/lib/routes";

interface CartItemRowProps {
  item: CartItem;
}

const CartItemRow = ({ item }: CartItemRowProps) => {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const handleUpdateQty = (action: "add" | "remove") => {
    startTransition(async () => {
      const res =
        action === "add"
          ? await addItemToCart(item)
          : await removeItemFromCart(item.productId);

      if (!res.success) {
        toast({
          variant: "destructive",
          description: res.message,
        });
      }
    });
  };

  return (
    <TableRow key={item.slug}>
      <TableCell>
        <Link
          href={ROUTES.product.details(item.slug)}
          className="flex items-center"
        >
          <Image src={item.image} alt={item.name} width={50} height={50} />
          <span className="px-2">{item.name}</span>
        </Link>
      </TableCell>
      <TableCell className="flex-center gap-2">
        <Button
          disabled={isPending}
          variant="outline"
          className="bg-black hover:bg-blue-950 text-white"
          type="button"
          onClick={() => handleUpdateQty("remove")}
        >
          {isPending ? (
            <Loader className="w-4 h-4 animate-spin" />
          ) : (
            <Minus className="w-4 h-4" />
          )}
        </Button>
        <span>{item.qty}</span>
        <Button
          disabled={isPending}
          variant="outline"
          className="bg-black hover:bg-blue-950 text-white"
          type="button"
          onClick={() => handleUpdateQty("add")}
        >
          {isPending ? (
            <Loader className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </Button>
      </TableCell>
      <TableCell className="text-right">₱{item.price}</TableCell>
    </TableRow>
  );
};

export default CartItemRow;
