"use server";

import {
  ShippingAddress,
  shippingAddressSchema,
  signInFormSchema,
  signUpFormSchema,
  paymentMethodSchema,
  UpdateUserFormValues,
  updateUserSchema,
} from "../validators";
import { auth, signIn, signOut } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { hashSync } from "bcrypt-ts-edge";
import { prisma } from "@/db/prisma";
import { Prisma } from "@prisma/client";
import z from "zod";
import {
  findAllUsers,
  GetAllUsersParams,
  removeUserById,
  updateUserAddressInDb,
  updateUserInDb,
  updateUserPaymentMethodInDb,
  updateUserRecord,
} from "../services/user-service";
import { revalidatePath } from "next/cache";
import { PAGE_SIZE } from "../constants";
import { ROUTES } from "../routes";

// Sign in the user with credentials
export async function signInWithCredentials(
  prevState: unknown,
  formData: FormData,
) {
  try {
    const user = signInFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    await signIn("credentials", user);

    return { success: true, message: "Signed in successfully!" };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return { success: false, message: "Invalid email or password" };
  }
}

// Sign in user out
export async function signOutUser() {
  await signOut();
}

// Sign up user
export async function signUpUser(prevState: unknown, formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;
  try {
    const validationResult = signUpFormSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
    });

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0]?.message;
      return {
        success: false,
        message: firstError || "Invalid form data",
        inputs: { name, email },
      };
    }

    const data = validationResult.data;
    const plainPassword = data.password;
    const hashedPassword = hashSync(data.password, 10);

    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
      },
    });

    await signIn("credentials", {
      email: data.email,
      password: plainPassword,
    });

    return { success: true, message: "User registered successfully!" };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "An account with this email already exists",
        inputs: { name, email },
      };
    }

    return {
      success: false,
      message: "Something went wrong. Please try again.",
      inputs: { name, email },
    };
  }
}

// Get user by ID
export async function getUserById(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId },
  });
  if (!user) throw new Error("User not found");
  return user;
}

// Update user's address
export async function updateUserAddress(data: ShippingAddress) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      throw new Error("User not found");
    }

    const address = shippingAddressSchema.parse(data);

    await updateUserAddressInDb(userId, address);

    revalidatePath(ROUTES.shippingAddress);

    return { success: true, message: "User updated successfully" };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update address",
    };
  }
}

// Update user's payment method
export async function updateUserPaymentMethod(
  data: z.infer<typeof paymentMethodSchema>,
) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      throw new Error("User not found");
    }

    const paymentMethod = paymentMethodSchema.parse(data);

    await updateUserPaymentMethodInDb(userId, paymentMethod.type);

    revalidatePath(ROUTES.paymentMethod);

    return { success: true, message: "User updated successfully" };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update payment method",
    };
  }
}

// Update user profile
export async function updateProfile(user: { name: string; email: string }) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) throw new Error("User is not authorized");

    await updateUserInDb(userId, user.name);

    return { success: true, message: "User updated successfully" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message: error instanceof Error ? error.message : "Update user failed",
    };
  }
}

export async function getAllUsers({
  limit = PAGE_SIZE,
  page,
  query,
}: GetAllUsersParams) {
  return findAllUsers({ limit, page, query });
}

// Delete a user
export async function deleteUser(id: string) {
  try {
    await removeUserById(id);

    revalidatePath(ROUTES.admin.users);

    return { success: true, message: "User deleted successfully" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message: error instanceof Error ? error.message : "Delete user failed",
    };
  }
}

// Update a user
export async function updateUser(user: UpdateUserFormValues) {
  try {
    const parsed = updateUserSchema.parse(user);

    await updateUserRecord({
      id: parsed.id,
      name: parsed.name,
      role: parsed.role,
    });

    revalidatePath(ROUTES.admin.users);

    return { success: true, message: "User updated successfully" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      success: false,
      message: error instanceof Error ? error.message : "User update failed",
    };
  }
}
