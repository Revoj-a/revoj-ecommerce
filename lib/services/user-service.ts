import { prisma } from "@/db/prisma";
import { ShippingAddress } from "../validators";

export async function updateUserAddressInDb(
  userId: string,
  address: ShippingAddress,
) {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { address },
  });

  return updatedUser;
}

export async function updateUserPaymentMethodInDb(
  userId: string,
  paymentType: string,
) {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { paymentMethod: paymentType },
  });

  return updatedUser;
}
