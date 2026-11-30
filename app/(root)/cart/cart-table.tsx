"use client";

import { Cart } from "@/lib/validators";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ArrowRight, Loader } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import CartItemRow from "@/components/shared/cart/cart-item-row";
import { ROUTES } from "@/lib/routes";

interface CartTableProps {
  cart?: Cart;
}

const CartTable = ({ cart }: CartTableProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!cart || cart.items.length === 0) {
    return (
      <div className="py-4">
        Cart is empty.{" "}
        <Link href={ROUTES.home} className="text-primary underline">
          Go Shopping
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="py-4 h2-bold">Shopping Cart</h1>
      <div className="grid md:grid-cols-4 md:gap-5">
        <div className="overflow-x-auto md:col-span-3">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-center">Quantity</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.items.map((item) => (
                <CartItemRow key={item.slug} item={item} />
              ))}
            </TableBody>
          </Table>
        </div>
        <Card>
          <CardContent className="p-4 gap-4">
            <div className="pb-3 text-xl">
              Subtotal ({cart.items.reduce((acc, c) => acc + c.qty, 0)}):
              <span className="font-bold">
                {formatCurrency(cart.itemsPrice)}
              </span>
            </div>
            <Button
              className="w-full bg-black hover:bg-blue-950 text-white"
              disabled={isPending}
              onClick={() =>
                startTransition(() => router.push(ROUTES.shippingAddress))
              }
            >
              {isPending ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              Proceed to Checkout
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default CartTable;
