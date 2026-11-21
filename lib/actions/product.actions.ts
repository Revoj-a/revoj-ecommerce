"use server";
import { Product } from "@/components/shared/types";
import { prisma } from "@/db/prisma";
import { LATEST_PRODUCTS_LIMIT, PAGE_SIZE } from "../constants";
import {
  getAllProductsData,
  GetAllProductsParams,
} from "../services/product-service";
import { isRedirectError } from "next/dist/client/components/redirect-error";

export async function getLatestProducts(): Promise<Product[]> {
  const data = await prisma.product.findMany({
    take: LATEST_PRODUCTS_LIMIT,
    orderBy: { createdAt: "desc" },
  });

  return data.map((product) => ({
    ...product,
    price: product.price.toString(),
    rating: Number(product.rating),
    createdAt: new Date(product.createdAt),
  }));
}

export async function getProductBySlug(slug: string) {
  return await prisma.product.findFirst({
    where: { slug: slug },
  });
}

export async function getAllProducts({
  query = "",
  limit = PAGE_SIZE,
  page,
  category,
}: GetAllProductsParams) {
  try {
    return await getAllProductsData({
      query,
      limit,
      page,
      category,
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch products",
    );
  }
}
