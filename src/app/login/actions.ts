"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { getAuthFieldErrors } from "@/lib/auth/form-errors";
import { getSafeReturnTo } from "@/lib/auth/return-to";
import { loginSchema } from "@/lib/schemas/auth";
import type { AuthFormState } from "@/lib/schemas/auth";

export async function loginAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const result = loginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!result.success) {
    return { fieldErrors: getAuthFieldErrors(result.error.issues) };
  }

  try {
    await signIn("credentials", {
      ...result.data,
      redirectTo: getSafeReturnTo(formData.get("returnTo")) ?? "/auth/redirect",
    });
  } catch (error) {
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return { message: "E-mail ou senha incorretos." };
    }
    throw error;
  }

  return {};
}
