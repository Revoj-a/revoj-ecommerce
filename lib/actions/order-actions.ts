"use server";

import { auth } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getMyCart } from "./cart-actions";
import { getUserById } from "./user-actions";
import {
  approvePayPalOrderInDb,
  createOrderInDb,
  createPayPalOrderInDb,
  getAllOrdersData,
  getOrdersByUser,
  markOrderAsDeliveredInDb,
  markOrderAsPaidInDb,
} from "../services/order-service";
import { ShippingAddress } from "../validators";
import { prisma } from "@/db/prisma";
import { convertToPlainObject } from "../utils";
import { revalidatePath } from "next/cache";
import { PAGE_SIZE } from "../constants";
import { ROUTES } from "../routes";
import { getPaymentProvider } from "../services/payment-service";

// Create order and order items
export async function createOrder() {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) throw new Error("User not found");

    const cart = await getMyCart();
    const user = await getUserById(userId);

    if (!session) throw new Error("User is not authenticated");

    if (!cart || cart.items.length === 0) {
      return {
        success: false,
        message: "Your account is empty",
        redirectTo: ROUTES.cart,
      };
    }

    if (!user.address) {
      return {
        success: false,
        message: "No shipping address",
        redirectTo: ROUTES.shippingAddress,
      };
    }

    if (!user.paymentMethod) {
      return {
        success: false,
        message: "No payment method",
        redirectTo: ROUTES.paymentMethod,
      };
    }

    const orderId = await createOrderInDb(
      userId,
      user.address as ShippingAddress,
      user.paymentMethod,
      cart,
    );

    return {
      success: true,
      message: "Order created successfully",
      redirectTo: ROUTES.order.details(orderId),
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create order",
    };
  }
}

// Get order by Id
export async function getOrderById(orderId: string) {
  const data = await prisma.order.findFirst({
    where: { id: orderId },
    include: {
      orderitems: true,
      user: { select: { name: true, email: true } },
    },
  });

  return convertToPlainObject(data);
}

// Create a new paypal order
export async function createPayPalOrder(orderId: string) {
  try {
    const paypalOrderId = await createPayPalOrderInDb(orderId);

    return {
      success: true,
      message: "PayPal order created successfully",
      data: paypalOrderId,
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create PayPal order",
    };
  }
}

export async function approvePaypalOrder(
  orderId: string,
  data: { orderID: string },
) {
  try {
    await approvePayPalOrderInDb(orderId, data.orderID);

    revalidatePath(ROUTES.order.details(orderId));

    return { success: true, message: "Your order has been paid" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to accept order",
    };
  }
}

// Get user's orders
export async function getMyOrders({
  limit = PAGE_SIZE,
  page,
}: {
  limit?: number;
  page: number;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error("User is not authorized");

    const result = await getOrdersByUser(session.user.id, limit, page);
    return result;
  } catch (error) {
    if (isRedirectError(error)) throw error;
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch orders",
    );
  }
}

// Get all orders
export async function getAllOrders({
  limit = PAGE_SIZE,
  page,
  query,
}: {
  limit?: number;
  page: number;
  query: string;
}) {
  try {
    const session = await auth();

    if (!session?.user) throw new Error("User is unauthorized");

    if (session?.user?.role !== "admin")
      throw new Error("Admin access required");

    return await getAllOrdersData({ limit, page, query });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch orders",
    );
  }
}

// Delete an order
export async function deleteOrder(id: string) {
  try {
    await prisma.order.delete({ where: { id } });

    revalidatePath(ROUTES.admin.orders);

    return { success: true, message: "Orders deleted successfully" };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete order",
    };
  }
}

// Update COD order to paid
export async function updateOrderToPaidCOD(orderId: string) {
  try {
    const session = await auth();

    if (!session?.user) {
      return { success: false, message: "User is not authenticated" };
    }

    if (session.user.role !== "admin") {
      return { success: false, message: "Admin access required" };
    }

    await markOrderAsPaidInDb({ orderId });

    revalidatePath(ROUTES.order.details(orderId));

    return { success: true, message: "Order marked as paid" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to update COD",
    };
  }
}

// Update COD order to delivered
export async function deliverOrder(orderId: string) {
  try {
    const session = await auth();

    if (!session?.user) {
      return { success: false, message: "User is not authorized" };
    }

    if (session.user.role !== "admin") {
      return { success: false, message: "Admin access required" };
    }

    await markOrderAsDeliveredInDb(orderId);

    revalidatePath(ROUTES.order.details(orderId));

    return { success: true, message: "Order has been marked as delivered" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update order deliver",
    };
  }
}

export async function createGcashPaymentSession(orderId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("User is not authenticated");

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: session.user.id },
  });
  if (!order) throw new Error("Order not found");
  if (order.isPaid) throw new Error("Order is already paid");

  const provider = getPaymentProvider();
  return provider.createCheckoutSession({
    orderId: order.id,
    amountPhp: Number(order.totalPrice),
    successUrl: `/order/${order.id}?payment=verifying`,
    cancelUrl: `/order/${order.id}?payment=cancelled`,
  });
}
