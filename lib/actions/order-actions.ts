"use server";

import { auth } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getMyCart } from "./cart-actions";
import { getUserById } from "./user.actions";
import {
  createOrderInDb,
  createPayPalOrderInDb,
} from "../services/order-service";
import { ShippingAddress } from "../validators";
import { prisma } from "@/db/prisma";
import { convertToPlainObject } from "../utils";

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
        redirectTo: "/cart",
      };
    }

    if (!user.address) {
      return {
        success: false,
        message: "No shipping address",
        redirectTo: "/shipping-address",
      };
    }

    if (!user.paymentMethod) {
      return {
        success: false,
        message: "No payment method",
        redirectTo: "/payment-method",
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
      redirectTo: `/order/${orderId}`,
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
