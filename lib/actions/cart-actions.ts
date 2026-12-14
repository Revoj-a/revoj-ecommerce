"use server";

import { cookies } from "next/headers";
import { CartItem } from "../validators";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import {
  fetchUserCart,
  insertItemToCart,
  removeItemFromServiceCart,
} from "../services/cart-service";
import { ROUTES } from "../routes";

export async function addItemToCart(data: CartItem) {
  try {
    const sessionCartId = (await cookies()).get("sessionCartId")?.value;
    if (!sessionCartId) throw new Error("Cart session not found");

    // Get session and user Id
    const session = await auth();
    const userId = session?.user?.id ? (session.user.id as string) : undefined;

    const result = await insertItemToCart(userId, sessionCartId, data);

    revalidatePath(ROUTES.product.details(result.productSlug));

    return {
      success: true,
      message: result.message,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to add item to cart",
    };
  }
}

export async function getMyCart() {
  try {
    const sessionCartId = (await cookies()).get("sessionCartId")?.value;
    if (!sessionCartId) return undefined;

    const session = await auth();
    const userId = session?.user?.id ? (session.user.id as string) : undefined;

    return await fetchUserCart(userId, sessionCartId);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      error.digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw error;
    }
    console.error("Failed to get cart:", error);
    return undefined;
  }
}

export async function removeItemFromCart(productId: string) {
  try {
    const sessionCartId = (await cookies()).get("sessionCartId")?.value;
    if (!sessionCartId) throw new Error("Cart session not found");

    const session = await auth();
    const userId = session?.user?.id ? (session.user.id as string) : undefined;

    const result = await removeItemFromServiceCart(
      userId,
      sessionCartId,
      productId,
    );

    revalidatePath(ROUTES.product.details(result.productSlug));

    return {
      success: true,
      message: result.message,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to remove item from cart",
    };
  }
}
