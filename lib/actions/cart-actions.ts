"use server";

import { CartItem } from "../validators";

export async function addItemToCart(data: CartItem) {
  return {
    success: true,
    message: "Item added to cart",
  };
}
