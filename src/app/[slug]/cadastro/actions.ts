"use server";

import { AuthError } from "next-auth";
import { Prisma } from "@/generated/prisma/client";
import { signIn } from "@/auth";
import { getAuthFieldErrors } from "@/lib/auth/form-errors";
import { getCompanySlugFromReturnTo, getSafeReturnTo } from "@/lib/auth/return-to";
import { customerRegisterSchema } from "@/lib/schemas/auth";
import type { AuthFormState } from "@/lib/schemas/auth";
import { getPublicBookingPage } from "@/services/appointment.service";
import { registerCustomerAccount } from "@/services/account.service";

export async function registerCustomerAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const result = customerRegisterSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!result.success) {
    return { fieldErrors: getAuthFieldErrors(result.error.issues) };
  }
  const returnTo = getSafeReturnTo(formData.get("returnTo"));
  const companySlug = getCompanySlugFromReturnTo(returnTo);
  if (!returnTo || !companySlug) {
    return {
      message: "Acesse o cadastro pela página do estabelecimento.",
    };
  }
  if (!(await getPublicBookingPage(companySlug))) {
    return { message: "Este espaço não está disponível para novos agendamentos." };
  }
  if (result.data.email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
    return {
      fieldErrors: { email: "Este e-mail está reservado ao administrador." },
    };
  }

  try {
    await registerCustomerAccount(result.data);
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
      redirectTo: returnTo,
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
