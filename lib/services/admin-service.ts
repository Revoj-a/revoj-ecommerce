import { prisma } from "@/db/prisma";
import { Prisma } from "@prisma/client";

export type SalesDataType = {
  month: string;
  totalSales: number;
}[];

export async function getOrderSummaryData() {
  const [
    ordersCount,
    productsCount,
    usersCount,
    totalSalesResult,
    salesDataRaw,
    latestSales,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count(),
    prisma.order.aggregate({
      _sum: { totalPrice: true },
    }),
    prisma.$queryRaw<
      Array<{ month: string; totalSales: Prisma.Decimal }>
    >`SELECT to_char("createdAt", 'MM/YY') as "month", sum("totalPrice") as "totalSales" FROM "Order" GROUP BY to_char("createdAt", 'MM/YY')`,
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true } },
      },
      take: 6,
    }),
  ]);

  const salesData: SalesDataType = salesDataRaw.map((entry) => ({
    month: entry.month,
    totalSales: Number(entry.totalSales),
  }));

  const totalSales = Number(totalSalesResult._sum.totalPrice ?? 0);

  return {
    ordersCount,
    productsCount,
    usersCount,
    totalSales,
    latestSales,
    salesData,
  };
}
