"use server";

import { AuthError } from "next-auth";
import { Prisma } from "@/generated/prisma/client";
import { signIn } from "@/auth";
import { getAuthFieldErrors } from "@/lib/auth/form-errors";
import { registerSchema } from "@/lib/schemas/auth";
import { registerBusinessAccount } from "@/services/account.service";
import type { AuthFormState } from "@/lib/schemas/auth";

export async function registerAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const result = registerSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!result.success) {
    return { fieldErrors: getAuthFieldErrors(result.error.issues) };
  }
  if (result.data.email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
    return {
      fieldErrors: { email: "Este e-mail está reservado ao administrador." },
    };
  }

  try {
    await registerBusinessAccount(result.data);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        fieldErrors: { email: "Este e-mail já possui uma conta. Faça login." },
      };
    }
    throw error;
  }

  try {
    await signIn("credentials", {
      email: result.data.email,
      password: result.data.password,
      redirectTo: "/auth/redirect",
    });
  } catch (error) {
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return {
        message:
          "Sua conta foi criada, mas não foi possível iniciar a sessão. Entre com seus dados.",
      };
    }
    throw error;
  }

  return {};
}
