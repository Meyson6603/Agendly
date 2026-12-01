"use server";

import { revalidatePath } from "next/cache";
import { professionalSchema } from "@/lib/schemas/scheduling";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";
import {
  addBusinessProfessional,
  changeProfessionalActive,
  saveWorkingHours,
} from "@/services/business.service";
import { requireBusinessAccount } from "@/services/admin-auth.service";
import { workingHoursSchema } from "@/lib/schemas/scheduling";
import {
  BusinessPlanLimitError,
  BusinessSubscriptionInactiveError,
} from "@/lib/domain-errors";

export async function addProfessionalAction(
  _previousState: SchedulingFormState,
  formData: FormData,
): Promise<SchedulingFormState> {
  const account = await requireBusinessAccount();
  const result = professionalSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!result.success) {
    return { message: "Informe um nome válido para o profissional." };
  }

  try {
    await addBusinessProfessional(account.companyId, result.data);
  } catch (error) {
    if (
      error instanceof BusinessPlanLimitError ||
      error instanceof BusinessSubscriptionInactiveError
    ) {
      return { message: error.message };
    }
    throw error;
  }
  revalidatePath("/dashboard");
  return { message: "Profissional cadastrado." };
}

export async function saveWorkingHoursAction(
  _previousState: SchedulingFormState,
  formData: FormData,
): Promise<SchedulingFormState> {
  const account = await requireBusinessAccount();
  const result = workingHoursSchema.safeParse({
    professionalId: formData.get("professionalId"),
    dayOfWeek: formData.get("dayOfWeek"),
    openTime: formData.get("openTime"),
    closeTime: formData.get("closeTime"),
    isClosed: formData.get("isClosed") === "on",
  });
  if (!result.success) {
    return { message: result.error.issues[0]?.message ?? "Horário inválido." };
  }

  const saved = await saveWorkingHours(account.companyId, result.data);
  if (!saved) {
    return { message: "Profissional não encontrado nesta empresa." };
  }

  revalidatePath("/dashboard");
  return { message: "Horário atualizado." };
}

export async function toggleProfessionalAction(formData: FormData): Promise<void> {
  const account = await requireBusinessAccount();
  const professionalId = formData.get("professionalId");
  const active = formData.get("active");
  if (
    typeof professionalId !== "string" ||
    !professionalId ||
    (active !== "true" && active !== "false")
  ) {
    throw new Error("Dados inválidos para atualizar o profissional.");
  }

  const result = await changeProfessionalActive(
    account.companyId,
    professionalId,
    active === "true",
  );
  if (result.count !== 1) {
    throw new Error("O profissional não pertence a esta empresa.");
  }

  revalidatePath("/dashboard");
}
