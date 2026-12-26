import { auth } from "@/auth";
import { CreateUpdateReviewInput, insertReviewSchema } from "../validators";
import { prisma } from "@/db/prisma";

export async function upsertProductReview(data: CreateUpdateReviewInput) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!session || !userId) {
    throw new Error("User is not authenticated");
  }

  // Validate and store the review
  const review = insertReviewSchema.parse({
    ...data,
    userId,
  });

  // Get the product that is being reviewed
  const product = await prisma.product.findFirst({
    where: { id: review.productId },
    select: { id: true, slug: true },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  // Check if user already reviewed
  const existingReview = await prisma.review.findFirst({
    where: {
      productId: review.productId,
      userId: review.userId,
    },
    select: { id: true },
  });

  await prisma.$transaction(async (tx) => {
    if (existingReview) {
      await tx.review.update({
        where: { id: existingReview.id },
        data: {
          title: review.title,
          description: review.description,
          rating: review.rating,
        },
      });
    } else {
      await tx.review.create({
        data: review,
      });
    }

    // Get average rating
    const [averageRating, numReviews] = await Promise.all([
      tx.review.aggregate({
        _avg: { rating: true },
        where: { productId: review.productId },
      }),

      // Get number of reviews
      tx.review.count({
        where: { productId: review.productId },
      }),
    ]);

    // Update the rating and numReviews in product table
    await tx.product.update({
      where: { id: review.productId },
      data: {
        rating: averageRating._avg.rating ?? 0,
        numReviews,
      },
    });
  });

  return {
    slug: product.slug,
    isUpdate: Boolean(existingReview),
  };
}

export type GetProductReviewsInput = {
  productId: string;
};

export async function listProductReviews({
  productId,
}: GetProductReviewsInput) {
  return prisma.review.findMany({
    where: { productId },
    include: {
      user: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export type GetUserProductReviewInput = GetProductReviewsInput & {
  userId: string;
};

export async function findUserProductReview({
  productId,
  userId,
}: GetUserProductReviewInput) {
  return prisma.review.findFirst({
    where: {
      productId,
      userId,
    },
  });
}
