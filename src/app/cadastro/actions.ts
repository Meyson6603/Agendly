"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { signIn } from "@/auth";
import { BUSINESS_GOOGLE_LOGIN_COOKIE } from "@/lib/auth/business-google-login";
import {
  getBusinessSignupFormValues,
  normalizeBusinessSignupCategory,
} from "@/lib/auth/business-signup-form";
import {
  BusinessSignupCheckoutStartingError,
  BusinessSignupConflictError,
  BusinessSignupProcessingError,
  PaymentConfigurationError,
} from "@/lib/domain-errors";
import { getAuthFieldErrors } from "@/lib/auth/form-errors";
import { registerSchema } from "@/lib/schemas/auth";
import { startBusinessSignupCheckout } from "@/services/business-subscription.service";
import type { AuthFormState } from "@/lib/schemas/auth";

export async function beginBusinessGoogleSignIn() {
  const cookieStore = await cookies();
  cookieStore.set(BUSINESS_GOOGLE_LOGIN_COOKIE, "1", {
    httpOnly: true,
    maxAge: 300,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  await signIn("google", { redirectTo: "/auth/redirect" });
}

export async function registerAction(
  previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = getBusinessSignupFormValues(formData);
  const returnWithValues = (state: AuthFormState): AuthFormState => ({
    ...state,
    revision: (previousState.revision ?? 0) + 1,
    values,
  });
  const formDataEntries = Object.fromEntries(formData.entries());
  const submittedCategory = formDataEntries.category;
  const result = registerSchema.safeParse({
    ...formDataEntries,
    category:
      typeof submittedCategory === "string"
        ? normalizeBusinessSignupCategory(submittedCategory)
        : submittedCategory,
  });
  if (!result.success) {
    return returnWithValues({ fieldErrors: getAuthFieldErrors(result.error.issues) });
  }
  if (result.data.email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
    return returnWithValues({
      fieldErrors: { email: "Este e-mail está reservado ao administrador." },
    });
  }

  let destination: string;
  try {
    destination = await startBusinessSignupCheckout(result.data);
  } catch (error) {
    if (error instanceof BusinessSignupConflictError) {
      return returnWithValues({ fieldErrors: { [error.field]: error.message } });
    }
    if (error instanceof BusinessSignupCheckoutStartingError) {
      return returnWithValues({ message: error.message });
    }
    if (error instanceof BusinessSignupProcessingError) {
      destination = `/cadastro/confirmacao?session_id=${encodeURIComponent(error.sessionId)}`;
    } else if (error instanceof PaymentConfigurationError) {
      return returnWithValues({ message: error.message });
    } else if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const target = error.meta?.target;
      const field =
        (Array.isArray(target) && target.some((value) => value === "slug")) ||
        (typeof target === "string" && target.includes("slug"))
          ? "slug"
          : "email";
      return returnWithValues({
        fieldErrors: {
          [field]:
            field === "slug"
              ? "Este endereço já está sendo usado. Escolha outro."
              : "Este e-mail já possui uma conta. Faça login.",
        },
      });
    } else {
      throw error;
    }
  }

  redirect(destination);
}
