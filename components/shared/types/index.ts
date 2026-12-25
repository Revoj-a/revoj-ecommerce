import { Decimal } from "@prisma/client/runtime/library";

export interface Product {
  name: string;
  slug: string;
  category: string;
  description: string;
  images: string[];
  price: number | string | Decimal;
  brand: string;
  rating: number | string | Decimal;
  numReviews: number;
  stock: number;
  isFeatured: boolean;
  banner?: string | null;
  createdAt: Date;
}

export type SerializedProduct = Omit<
  Product,
  "price" | "rating" | "createdAt"
> & {
  id?: string;
  price: string;
  rating: string;
  numReviews: number;
  createdAt: string | Date;
};
