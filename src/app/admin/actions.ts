"use server";

import { revalidatePath } from "next/cache";
import { deactivateCompanySchema } from "@/lib/schemas/admin";
import { requireAdmin } from "@/services/admin-auth.service";
import { deactivateCompany } from "@/services/company-retention.service";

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
