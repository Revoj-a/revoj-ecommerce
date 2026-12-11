import { Prisma } from "@prisma/client";
import { ROUTES } from "../routes";

export type ProductFilterInput = {
  query?: string;
  category?: string;
  price?: string;
  rating?: string;
};

function normalizeSearchQuery(query?: string): string | undefined {
  const trimmed = query?.trim();
  if (!trimmed || trimmed.toLowerCase() === "all") return undefined;
  return trimmed;
}

function parsePriceFilter(price?: string): Prisma.DecimalFilter | undefined {
  if (!price || price === "all") return undefined;

  if (price.includes("-")) {
    const [rawMin = "", rawMax = ""] = price.split("-");
    const filter: Prisma.DecimalFilter = {};

    if (rawMin.trim() !== "") {
      const min = Number(rawMin);
      if (!Number.isNaN(min)) filter.gte = min;
    }

    if (rawMax.trim() !== "") {
      const max = Number(rawMax);
      if (!Number.isNaN(max)) filter.lte = max;
    }

    return Object.keys(filter).length > 0 ? filter : undefined;
  }

  if (price.trim() !== "") {
    const min = Number(price);
    if (!Number.isNaN(min)) return { gte: min };
  }

  return undefined;
}

function parseRatingFilter(rating?: string): Prisma.DecimalFilter | undefined {
  if (!rating || rating === "all" || rating.trim() === "") return undefined;

  const numericRating = Number(rating);
  if (Number.isNaN(numericRating)) return undefined;

  return { gte: numericRating };
}

export function buildProductWhere({
  query,
  category,
  price,
  rating,
}: ProductFilterInput): Prisma.ProductWhereInput {
  const normalizedQuery = normalizeSearchQuery(query);
  const priceFilter = parsePriceFilter(price);
  const ratingFilter = parseRatingFilter(rating);

  return {
    ...(normalizedQuery
      ? { name: { contains: normalizedQuery, mode: "insensitive" } }
      : {}),
    ...(category && category !== "all"
      ? { category: { equals: category, mode: "insensitive" } }
      : {}),
    ...(priceFilter ? { price: priceFilter } : {}),
    ...(ratingFilter ? { rating: ratingFilter } : {}),
  };
}

export function buildSortOrder(
  sort?: string,
): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "lowest":
      return { price: "asc" };
    case "highest":
      return { price: "desc" };
    case "rating":
      return { rating: "desc" };
    case "newest":
    default:
      return { createdAt: "desc" };
  }
}

export type SearchQueryParams = {
  q: string;
  category: string;
  price: string;
  rating: string;
  sort: string;
  page: string;
};

export function buildSearchUrl(
  current: SearchQueryParams,
  overrides: Partial<Record<keyof SearchQueryParams, string | number>> = {},
): string {
  const stringifiedOverrides = Object.fromEntries(
    Object.entries(overrides)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, String(value)]),
  );

  const isFilterChanged = Object.keys(stringifiedOverrides).some(
    (key) => key !== "page",
  );

  const next = {
    ...current,
    ...stringifiedOverrides,
    ...(overrides.page === undefined && isFilterChanged ? { page: "1" } : {}),
  };

  return `${ROUTES.search ?? "/search"}?${new URLSearchParams(next).toString()}`;
}

export type SearchMetadataParams = {
  q?: string;
  category?: string;
  price?: string;
  rating?: string;
};

function hasActiveFilter(value?: string): value is string {
  return Boolean(value && value !== "all" && value.trim() !== "");
}

export function buildSearchPageTitle({
  q,
  category,
  price,
  rating,
}: SearchMetadataParams): string {
  const parts: string[] = [];

  if (hasActiveFilter(q)) parts.push(`Search: "${q.trim()}"`);
  if (hasActiveFilter(category)) parts.push(`Category: ${category.trim()}`);
  if (hasActiveFilter(price)) parts.push(`Price: ${price.trim()}`);
  if (hasActiveFilter(rating)) parts.push(`Rating: ${rating.trim()}+`);

  return parts.length > 0 ? parts.join(" . ") : "Search Products";
}
