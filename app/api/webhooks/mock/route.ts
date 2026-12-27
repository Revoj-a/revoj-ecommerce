import { prisma } from "@/db/prisma";
import { mockWebhookSchema } from "@/lib/validators";
import { NextResponse } from "next/server";
import z from "zod";

export async function POST(req: Request) {
  // Sandbox guard: for setting MOCK_WEBHOOK_SECRET
  const expectedSecret = process.env.MOCK_WEBHOOK_SECRET;
  if (expectedSecret) {
    const providedSecret = req.headers.get("x-mock-webhook-secret");
    if (providedSecret !== expectedSecret) {
      return NextResponse.json(
        { error: "Invalid mock webhook signature" },
        { status: 401 },
      );
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = mockWebhookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid webhook payload",
        details: z.flattenError(parsed.error),
      },
      { status: 400 },
    );
  }

  const { orderId, sessionId, status } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { id: true, isPaid: true },
      });

      if (!order) {
        return { kind: "NOT FOUND" as const };
      }

      if (order.isPaid) {
        return { kind: "ALREADY PAID" as const, orderId: order.id };
      }

      if (status === "FAILED") {
        await tx.order.update({
          where: { id: orderId },
          data: {
            paymentResult: {
              id: sessionId,
              status: "FAILED",
              provider: "MOCK_GCASH",
              updatedAt: new Date().toISOString(),
            },
          },
        });
        return { kind: "FAILED" as const, orderId: order.id };
      }

      const paidAt = new Date();
      await tx.order.update({
        where: { id: orderId },
        data: {
          isPaid: true,
          paidAt,
          paymentResult: {
            id: sessionId,
            status: "PAID",
            provider: "MOCK_GCASH",
            paidAt: paidAt.toISOString(),
          },
        },
      });

      return { kind: "PAID" as const, orderId: order.id };
    });

    if (result.kind === "NOT FOUND") {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (error) {
    console.error("Mock webhook error:", error);
    return NextResponse.json(
      { error: "Failed to process mock webhook" },
      { status: 500 },
    );
  }
}
