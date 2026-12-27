import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrderById } from "@/lib/actions/order-actions";
import { formatCurrency, formatDateTime, formatId } from "@/lib/utils";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

interface GcashSuccessPageProps {
  params: Promise<{ id: string }>;
}

const GCashSuccessPage = async ({ params }: GcashSuccessPageProps) => {
  const { id } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect(`/sign-in?callbackUrl=/order/${id}/success`);
  }

  const order = await getOrderById(id);
  if (!order) notFound();

  const isUser = order.userId === session.user.id;
  const isAdmin = session.user.role === "admin";
  if (!isUser && !isAdmin) notFound();

  return (
    <main className="mx-auto max-w-xl py-8">
      <Card className="border border-border bg-card">
        <CardHeader>
          <CardTitle>
            {order.isPaid
              ? "GCash Payment Confirmed"
              : "Verifying GCash Payment"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Order</span>
            <span className="font-medium">{formatId(order.id)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total Paid</span>
            <span className="font-medium">
              {formatCurrency(order.totalPrice)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            {order.isPaid ? (
              <Badge variant="secondary">
                Paid
                {order.paidAt
                  ? ` at ${formatDateTime(order.paidAt).dateTime}`
                  : ""}
              </Badge>
            ) : (
              <Badge variant="outline">Pending confirmation</Badge>
            )}
          </div>
          {!order.isPaid && (
            <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              The order has not marked the order paid. Refresh in a moment or
              return to the order page to retry.
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <Link
              href={`/order/${order.id}`}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              View Order Details
            </Link>
            <Link
              href="/"
              className="rounded-md border px-4 py-2 text-sm font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
};

export default GCashSuccessPage;
