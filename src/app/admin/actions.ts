"use server";

import { revalidatePath } from "next/cache";
import { deactivateCompanySchema } from "@/lib/schemas/admin";
import { requireAdmin } from "@/services/admin-auth.service";
import {
  deactivateCompany,
  manuallyAnonymizeInactiveCompany,
} from "@/services/company-retention.service";

export async function deactivateCompanyAction(input: unknown) {
  await requireAdmin();
  const parsed = deactivateCompanySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Identificador de empresa inválido." };
  }

  const result = await deactivateCompany(parsed.data.companyId);
  revalidatePath("/admin");

  if (result.status === "not_found") {
    return { ok: false, message: "A empresa não foi encontrada." };
  }
  if (result.status === "anonymized") {
    return { ok: false, message: "Esta empresa já foi anonimizada." };
  }
  if (result.subscriptionCancellation === "pending") {
    return {
      ok: true,
      message:
        "A empresa foi inativada, mas o cancelamento Stripe falhou. Tente novamente pelo painel; o prazo de anonimização não avançará sem o cancelamento.",
    };
  }

  return {
    ok: true,
    message:
      "Empresa inativa. O acesso foi encerrado e os dados serão anonimizados após seis meses, preservando os registros de agendamento e valores.",
  };
}

export async function deleteInactiveCompanyAction(input: unknown) {
  await requireAdmin();
  const parsed = deactivateCompanySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Identificador de empresa inválido." };
  }

  const result = await manuallyAnonymizeInactiveCompany(parsed.data.companyId);
  revalidatePath("/admin");

  if (result.status === "not_found") {
    return { ok: false, message: "A empresa não foi encontrada." };
  }
  if (result.status === "already_anonymized") {
    return { ok: false, message: "Esta empresa já foi anonimizada." };
  }
  if (result.status === "active") {
    return {
      ok: false,
      message: "Inative a empresa antes de excluí-la.",
    };
  }
  if (result.status === "subscription_pending") {
    return {
      ok: false,
      message:
        "A assinatura Stripe ainda não foi cancelada. Tente novamente o cancelamento antes de excluir.",
    };
  }
  if (result.status === "not_eligible") {
    return {
      ok: false,
      message: "A empresa mudou de estado; atualize o painel e tente novamente.",
    };
  }

  return {
    ok: true,
    message:
      "Empresa excluída e dados pessoais anonimizados. Agendamentos e valores foram preservados.",
  };
}
