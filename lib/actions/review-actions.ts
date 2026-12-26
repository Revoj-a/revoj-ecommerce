"use server";

import { revalidatePath } from "next/cache";
import {
  findUserProductReview,
  GetProductReviewsInput,
  listProductReviews,
  upsertProductReview,
} from "../services/review-services";
import { CreateUpdateReviewInput } from "../validators";
import { ROUTES } from "../routes";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { auth } from "@/auth";

export async function createUpdateReview(data: CreateUpdateReviewInput) {
  try {
    const { slug, isUpdate } = await upsertProductReview(data);

    revalidatePath(ROUTES.product.details(slug));

    return {
      success: true,
      message: isUpdate
        ? "Review Updated Successfully"
        : "Review Submitted Successfully",
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;

    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update review",
    };
  }
}

// Get all reviews for a product
export async function getReviews(input: GetProductReviewsInput) {
  const data = await listProductReviews(input);
  return { data };
}

// Get a review written by the current user
export async function getReviewByProductId({
  productId,
}: GetProductReviewsInput) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!session || !userId) {
    throw new Error("User is not authenticated");
  }

  return findUserProductReview({ productId, userId });
}
