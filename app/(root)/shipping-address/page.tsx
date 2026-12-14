import { auth } from "@/auth";
import { getMyCart } from "@/lib/actions/cart-actions";
import { getUserById } from "@/lib/actions/user-actions";
import { redirect } from "next/navigation";
import { ShippingAddress } from "@/lib/validators";
import ShippingAddressForm from "./shipping-address-form";
import CheckoutSteps from "@/components/shared/checkout-steps";
import { ROUTES } from "@/lib/routes";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shipping Address",
};

const ShippingAddressPage = async () => {
  const cart = await getMyCart();

  if (!cart || cart.items.length === 0) redirect(ROUTES.cart);

  const session = await auth();

  const userId = session?.user?.id;

  if (!userId) throw new Error("No user ID");

  const user = await getUserById(userId);

  return (
    <>
      <CheckoutSteps current={1} />
      <ShippingAddressForm address={user.address as ShippingAddress} />
    </>
  );
};

export default ShippingAddressPage;
