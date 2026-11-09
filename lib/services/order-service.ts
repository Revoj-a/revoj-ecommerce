import { prisma } from "@/db/prisma";
import {
  Cart,
  CartItem,
  insertOrderSchema,
  ShippingAddress,
} from "../validators";
import { paypal } from "../paypal";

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

export async function createPayPalOrderInDb(orderId: string) {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
  });

  if (!order) {
    throw new Error("Order not found");
  }

  const paypalOrder = await paypal.createOrder(Number(order.totalPrice));

  await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentResult: {
        id: paypalOrder.id,
        email_address: "",
        status: "",
        pricePaid: 0,
      },
    },
  });

  return paypalOrder.id;
}
