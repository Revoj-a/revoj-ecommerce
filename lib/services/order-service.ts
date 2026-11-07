import { prisma } from "@/db/prisma";
import {
  Cart,
  CartItem,
  insertOrderSchema,
  ShippingAddress,
} from "../validators";

export async function createOrderInDb(
  userId: string,
  userAddress: ShippingAddress,
  paymentMethod: string,
  cart: Cart,
) {
  const orderData = insertOrderSchema.parse({
    userId,
    shippingAddress: userAddress,
    paymentMethod,
    itemsPrice: cart.itemsPrice,
    shippingPrice: cart.shippingPrice,
    taxPrice: cart.taxPrice,
    totalPrice: cart.totalPrice,
  });

  const orderId = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({ data: orderData });

    for (const item of cart.items as CartItem[]) {
      await tx.orderItem.create({
        data: {
          ...item,
          price: item.price,
          orderId: createdOrder.id,
        },
      });
    }

    await tx.cart.update({
      where: { id: cart.id },
      data: {
        items: [],
        totalPrice: 0,
        taxPrice: 0,
        shippingPrice: 0,
        itemsPrice: 0,
      },
    });

    return createdOrder.id;
  });

  if (!orderId) throw new Error("Order not created");

  return orderId;
}
