"use server";
import { Product } from "@/components/shared/types";
import { prisma } from "@/db/prisma";
import { LATEST_PRODUCTS_LIMIT, PAGE_SIZE } from "../constants";
import {
  createProductInDb,
  deleteProductById,
  findAllCategories,
  findFeaturedProducts,
  getAllProductsData,
  GetAllProductsParams,
  updateProductInDb,
} from "../services/product-service";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { CreateProductInput, UpdateProductInput } from "../validators";
import { convertToPlainObject } from "../utils";
import { ROUTES } from "../routes";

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

export async function getProductById(productId: string) {
  const data = await prisma.product.findFirst({
    where: { id: productId },
  });

  return convertToPlainObject(data);
}

export async function getAllProducts({
  query = "",
  limit = PAGE_SIZE,
  page,
  category,
  price,
  rating,
  sort,
}: GetAllProductsParams) {
  try {
    const result = await getAllProductsData({
      query,
      limit,
      page,
      category,
      price,
      rating,
      sort,
    });

    return {
      data: convertToPlainObject(result.data),
      totalPages: result.totalPages,
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch products",
    );
  }
}

export async function deleteProduct(id: string) {
  try {
    const session = await auth();

    if (!session?.user) {
      return { success: false, message: "User is not authorized" };
    }

    if (session.user.role !== "admin") {
      return { success: false, message: "Admin access is required" };
    }

    await deleteProductById(id);

    revalidatePath(ROUTES.admin.products);

    return {
      success: true,
      message: "Product deleted successfully",
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete product",
    };
  }
}

export async function createProduct(data: CreateProductInput) {
  try {
    const session = await auth();

    if (!session?.user) {
      return { success: false, message: "User is not authorized" };
    }

    if (session.user.role !== "admin") {
      return { success: false, message: "Admin access is required" };
    }

    await createProductInDb(data);

    revalidatePath(ROUTES.admin.products);

    return {
      success: true,
      message: "Product created successfully",
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create product",
    };
  }
}

export async function updateProduct(data: UpdateProductInput) {
  try {
    const session = await auth();

    if (!session?.user) {
      return { success: false, message: "User is not authorized" };
    }

    if (session.user.role !== "admin") {
      return { success: false, message: "Admin access is required" };
    }

    await updateProductInDb(data);

    revalidatePath(ROUTES.admin.products);

    return {
      success: true,
      message: "Product updated successfully",
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update product",
    };
  }
}

// Get all categories
export async function getAllCategories() {
  return findAllCategories();
}

// Get featured products
export async function getFeaturedProducts() {
  return findFeaturedProducts();
}
