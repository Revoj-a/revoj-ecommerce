import { prisma } from "@/db/prisma";
import {
  Cart,
  CartItem,
  insertOrderSchema,
  PaymentResult,
  ShippingAddress,
} from "../validators";
import { paypal } from "../paypal";
import { PAGE_SIZE } from "../constants";
import { Prisma } from "@prisma/client";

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

  if (!order) throw new Error("Order not found");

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

export async function approvePayPalOrderInDb(
  orderId: string,
  paypalOrderId: string,
) {
  const order = await prisma.order.findFirst({
    where: { id: orderId },
    include: { orderitems: true },
  });

  if (!order) throw new Error("Order not found");

  if (order.isPaid) throw new Error("Order is already paid");

  const captureData = await paypal.capturePayment(paypalOrderId);

  if (
    !captureData ||
    captureData.id !== (order.paymentResult as PaymentResult)?.id ||
    captureData.status !== "COMPLETED"
  ) {
    throw new Error("Error in PayPal payment");
  }

  const paymentResult: PaymentResult = {
    id: captureData.id,
    status: captureData.status,
    email_address: captureData.payer.email_address,
    pricePaid:
      captureData.purchase_units[0]?.payments?.captures[0]?.amount?.value,
  };

  await prisma.$transaction(async (tx) => {
    for (const item of order.orderitems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.qty } },
      });
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        isPaid: true,
        paidAt: new Date(),
        paymentResult,
      },
    });
  });

  const updatedOrder = await prisma.order.findFirst({
    where: { id: orderId },
    include: {
      orderitems: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!updatedOrder) throw new Error("Order not found");

  return updatedOrder;
}

export async function getOrdersByUser(
  userId: string,
  limit = PAGE_SIZE,
  page: number,
) {
  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    }),

    prisma.order.count({
      where: { userId },
    }),
  ]);

  return { data, totalPages: Math.ceil(dataCount / limit) };
}

export async function getAllOrdersData({
  limit = PAGE_SIZE,
  page,
  query,
}: {
  limit?: number;
  page: number;
  query: string;
}) {
  const queryFilter: Prisma.OrderWhereInput =
    query && query !== "all"
      ? {
          user: {
            name: {
              contains: query,
              mode: "insensitive",
            } as Prisma.StringFilter,
          },
        }
      : {};
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where: {
        ...queryFilter,
      },
      orderBy: { createdAt: "desc" },
      take: safeLimit,
      skip: (safePage - 1) * safeLimit,
      include: {
        user: { select: { name: true } },
      },
    }),
    prisma.order.count(),
  ]);

  return {
    data,
    totalPages: Math.ceil(dataCount / safeLimit),
  };
}

export async function markOrderAsPaidInDb({
  orderId,
  paymentResult,
}: {
  orderId: string;
  paymentResult?: PaymentResult;
}) {
  const order = await prisma.order.findFirst({
    where: { id: orderId },
    include: { orderitems: true },
  });

  if (!order) throw new Error("Order not found");

  if (order.isPaid) throw new Error("Order is already paid");

  await prisma.$transaction(async (tx) => {
    for (const item of order.orderitems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.qty } },
      });
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        isPaid: true,
        paidAt: new Date(),
        ...(paymentResult ? { paymentResult } : {}),
      },
    });
  });

  const updatedOrder = await prisma.order.findFirst({
    where: { id: orderId },
    include: {
      orderitems: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!updatedOrder) {
    throw new Error("Order not found");
  }

  return updatedOrder;
}

export async function markOrderAsDeliveredInDb(orderId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId },
  });

  if (!order) throw new Error("Order not found");

  if (!order.isPaid) throw new Error("Order is not paid");

  return await prisma.order.update({
    where: { id: orderId },
    data: {
      isDelivered: true,
      deliveredAt: new Date(),
    },
  });
}
