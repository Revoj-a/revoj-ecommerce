import { convertToPlainObject, round2Decimal } from "../utils";
import { CartItem, cartItemSchema, insertCartSchema } from "../validators";
import { prisma } from "@/db/prisma";
import { Prisma } from "@prisma/client";

export const calcPrice = (items: CartItem[]) => {
  const itemsPrice = round2Decimal(
      items.reduce((acc, item) => acc + Number(item.price) * item.qty, 0),
    ),
    shippingPrice = round2Decimal(itemsPrice > 100 ? 0 : 10),
    taxPrice = round2Decimal(0.15 * itemsPrice),
    totalPrice = round2Decimal(itemsPrice + taxPrice + shippingPrice);

  return {
    itemsPrice: itemsPrice.toFixed(2),
    shippingPrice: shippingPrice.toFixed(2),
    taxPrice: taxPrice.toFixed(2),
    totalPrice: totalPrice.toFixed(2),
  };
};

export async function fetchUserCart(userId?: string, sessionCartId?: string) {
  const cart = await prisma.cart.findFirst({
    where: userId ? { userId } : { sessionCartId },
  });

  if (!cart) return undefined;

  return convertToPlainObject({
    ...cart,
    items: cart.items as CartItem[],
    itemsPrice: cart.itemsPrice.toString(),
    totalPrice: cart.totalPrice.toString(),
    shippingPrice: cart.shippingPrice.toString(),
    taxPrice: cart.taxPrice.toString(),
  });
}

export async function insertItemToCart(
  userId: string | undefined,
  sessionCartId: string,
  rawData: CartItem,
) {
  // Validate incoming item
  const item = cartItemSchema.parse(rawData);

  // Fetch product & stock information
  const product = await prisma.product.findFirst({
    where: { id: item.productId },
  });

  if (!product) {
    throw new Error("Product not Found");
  }

  // Get existing cart
  const cart = await fetchUserCart(userId, sessionCartId);

  if (!cart) {
    if (product.stock < item.qty) {
      throw new Error("Not enough stock");
    }

    const newCart = insertCartSchema.parse({
      userId,
      items: [item],
      sessionCartId,
      ...calcPrice([item]),
    });

    await prisma.cart.create({
      data: newCart,
    });

    return {
      message: `${product.name} added to cart`,
      productSlug: product.slug,
    };
  } else {
    // Update existing cart
    const existingItem = (cart.items as CartItem[]).find(
      (x) => x.productId === item.productId,
    );

    let updatedItems: CartItem[];

    if (existingItem) {
      const newQty = existingItem.qty + item.qty;
      if (product.stock < newQty) {
        throw new Error("Not enough stock");
      }

      updatedItems = (cart.items as CartItem[]).map((x) =>
        x.productId === item.productId ? { ...x, qty: newQty } : x,
      );
    } else {
      if (product.stock < item.qty) {
        throw new Error("Not enough stock");
      }
      updatedItems = [...(cart.items as CartItem[]), item];
    }

    await prisma.cart.update({
      where: { id: cart.id },
      data: {
        items: updatedItems as Prisma.CartUpdateitemsInput[],
        ...calcPrice(updatedItems),
      },
    });

    return {
      message: `${product.name} ${existingItem ? "updated in" : "added to cart"}`,
      productSlug: product.slug,
    };
  }
}

export async function removeItemFromServiceCart(
  userId: string | undefined,
  sessionCartId: string,
  productId: string,
) {
  const product = await prisma.product.findFirst({
    where: { id: productId },
  });

  if (!product) throw new Error("Product not found");

  // Fetch the cart
  const cart = await fetchUserCart(userId, sessionCartId);
  if (!cart) throw new Error("Cart not found");

  const existingItem = (cart.items as CartItem[]).find(
    (x) => x.productId === productId,
  );

  if (!existingItem) throw new Error("Item not found");

  let updatedItems: CartItem[];

  if (existingItem.qty === 1) {
    updatedItems = (cart.items as CartItem[]).filter(
      (x) => x.productId !== productId,
    );
  } else {
    updatedItems = (cart.items as CartItem[]).map((x) =>
      x.productId === productId ? { ...x, qty: x.qty - 1 } : x,
    );
  }

  // Update the database
  await prisma.cart.update({
    where: { id: cart.id },
    data: {
      items: updatedItems as Prisma.CartUpdateitemsInput[],
      ...calcPrice(updatedItems),
    },
  });

  return {
    message: `${product.name} was removed from cart`,
    productSlug: product.slug,
  };
}
