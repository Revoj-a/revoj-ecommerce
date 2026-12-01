import { prisma } from "@/db/prisma";
import { ShippingAddress, UpdateUserInput } from "../validators";
import { PAGE_SIZE } from "../constants";
import { Prisma } from "@prisma/client";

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

export interface GetAllUsersParams {
  limit?: number;
  page: number;
  query: string;
}

export async function findAllUsers({
  limit = PAGE_SIZE,
  page,
  query,
}: GetAllUsersParams) {
  const queryFilter: Prisma.UserWhereInput =
    query && query !== "all"
      ? {
          name: {
            contains: query,
            mode: "insensitive",
          } as Prisma.StringFilter,
        }
      : {};
  const [data, dataCount] = await Promise.all([
    prisma.user.findMany({
      where: {
        ...queryFilter,
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    }),
    prisma.user.count(),
  ]);

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
}

export async function removeUserById(id: string) {
  return prisma.user.delete({ where: { id } });
}

export async function updateUserRecord({ id, name, role }: UpdateUserInput) {
  return prisma.user.update({
    where: { id },
    data: {
      name,
      role,
    },
  });
}
