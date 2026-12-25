"use server";

import { revalidatePath } from "next/cache";
import {
  GetProductReviewsInput,
  listProductReviews,
  upsertProductReview,
} from "../services/review-services";
import { CreateUpdateReviewInput } from "../validators";
import { ROUTES } from "../routes";
import { isRedirectError } from "next/dist/client/components/redirect-error";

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
