import { getOrderById } from "@/lib/actions/order-actions";
import { notFound } from "next/navigation";
import OrderDetailsTable from "./order-details-table";
import { ShippingAddress } from "@/lib/validators";
import { auth } from "@/auth";

export const metadata = {
  title: "Order Details",
};

const OrderDetailsPage = async (props: {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    payment?: string;
  }>;
}) => {
  const { id } = await props.params;
  const { payment } = await props.searchParams;

  const order = await getOrderById(id);
  if (!order) notFound();

  const session = await auth();

  return (
    <>
      {!order.isPaid && payment === "verifying" && (
        <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Verifying your Gcash payment... Refresh if the status has not updated
          yet.
        </div>
      )}
      {!order.isPaid && payment === "cancelled" && (
        <div className="mb-4 rounded-md border border-border bg-muted p-3 text-sm">
          GCash checkout was cancelled. You can try again below.
        </div>
      )}
      <OrderDetailsTable
        order={{
          ...order,
          shippingAddress: order.shippingAddress as ShippingAddress,
        }}
        paypalClientId={process.env.PAYPAL_CLIENT_ID || "sb"}
        isAdmin={session?.user?.role === "admin" || false}
      />
    </>
  );
};

export default OrderDetailsPage;
