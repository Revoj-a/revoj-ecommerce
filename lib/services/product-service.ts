import { Prisma } from "@prisma/client";
import { PAGE_SIZE } from "../constants";
import { prisma } from "@/db/prisma";
import {
  CreateProductInput,
  insertProductSchema,
  UpdateProductInput,
  updateProductSchema,
} from "../validators";
import { convertToPlainObject } from "../utils";

export type GetAllProductsParams = {
  query?: string;
  limit?: number;
  page: number;
  category?: string;
  price?: string;
  rating?: string;
  sort?: string;
};

export async function getAllProductsData({
  query,
  limit = PAGE_SIZE,
  page,
  category,
  price,
  rating,
  sort,
}: GetAllProductsParams) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);
  const trimmedQuery = query?.trim();
  const hasSearchQuery =
    Boolean(trimmedQuery) && trimmedQuery!.toLowerCase() !== "all";

  const where: Prisma.ProductWhereInput = {
    ...(hasSearchQuery
      ? {
          name: {
            contains: trimmedQuery,
            mode: "insensitive",
          },
        }
      : {}),
    ...(category && category !== "all"
      ? {
          category: {
            equals: category,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const [data, dataCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: safeLimit,
      skip: (safePage - 1) * safeLimit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data,
    totalPages: Math.ceil(dataCount / safeLimit),
  };
}

export async function deleteProductById(id: string) {
  const productExists = await prisma.product.findFirst({
    where: { id },
  });

  if (!productExists) throw new Error("Product not found");

  return await prisma.product.delete({
    where: { id },
  });
}

export async function createProductInDb(data: CreateProductInput) {
  const parsedProduct = insertProductSchema.parse(data);

  return await prisma.product.create({
    data: parsedProduct,
  });
}

export async function updateProductInDb(data: UpdateProductInput) {
  const parsedProduct = updateProductSchema.parse(data);
  const productExists = await prisma.product.findFirst({
    where: { id: parsedProduct.id },
  });

  if (!productExists) throw new Error("Product not found");

  await prisma.product.update({
    where: { id: parsedProduct.id },
    data: parsedProduct,
  });
}

export async function findAllCategories() {
  return prisma.product.groupBy({
    by: ["category"],
    _count: true,
  });
}

export async function findFeaturedProducts() {
  const data = await prisma.product.findMany({
    where: { isFeatured: true },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  return convertToPlainObject(data);
}
