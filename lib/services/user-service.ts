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

export async function updateUserInDb(userId: string, name: string) {
  const currentUser = await prisma.user.findFirst({
    where: { id: userId },
  });

  if (!currentUser) throw new Error("User not found");

  const updatedUser = await prisma.user.update({
    where: { id: currentUser.id },
    data: { name },
  });

  return updatedUser;
}
