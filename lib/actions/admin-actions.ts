"use server";

import { auth } from "@/auth";
import { getOrderSummaryData } from "../services/admin-service";
import { isRedirectError } from "next/dist/client/components/redirect-error";

export async function getOrderSummary() {
  try {
    const session = await auth();

    if (!session?.user) throw new Error("Unauthorized");

    const summary = await getOrderSummaryData();
    return summary;
  } catch (error) {
    if (isRedirectError(error)) throw error;
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch order summary",
    );
  }
}
