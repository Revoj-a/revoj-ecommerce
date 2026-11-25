import { productDefaultValues } from "@/lib/constants";
import type { UpdateProductInput } from "@/lib/validators";
import type { Product } from "../shared/types";

export function mapProductToFormValues(
  product?: Product,
  productId?: string,
): UpdateProductInput {
  if (!product) {
    return {
      ...productDefaultValues,
      id: "",
    };
  }

  return {
    id: productId ?? "",
    name: product.name,
    slug: product.slug,
    category: product.category,
    brand: product.brand,
    description: product.description,
    stock: Number(product.stock),
    images: [...product.images],
    isFeatured: product.isFeatured,
    banner: product.banner ?? null,
    price: String(product.price),
  };
}
