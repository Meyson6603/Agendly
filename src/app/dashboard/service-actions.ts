"use server";

import { revalidatePath } from "next/cache";
import { serviceSchema } from "@/lib/schemas/scheduling";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";
import { addBusinessService, changeServiceActive } from "@/services/business.service";
import { requireBusinessAccount } from "@/services/admin-auth.service";

export async function addServiceAction(
  _previousState: SchedulingFormState,
  formData: FormData,
): Promise<SchedulingFormState> {
  const account = await requireBusinessAccount();
  const result = serviceSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!result.success) {
    return {
      message: "Confira os dados do serviço.",
    };
  }

  await addBusinessService(account.companyId, result.data);
  revalidatePath("/dashboard");
  return { message: "Serviço cadastrado." };
}

export async function toggleServiceAction(formData: FormData): Promise<void> {
  const account = await requireBusinessAccount();
  const serviceId = formData.get("serviceId");
  const active = formData.get("active");
  if (
    typeof serviceId !== "string" ||
    !serviceId ||
    (active !== "true" && active !== "false")
  ) {
    throw new Error("Dados inválidos para atualizar o serviço.");
  }

  const result = await changeServiceActive(
    account.companyId,
    serviceId,
    active === "true",
  );
  if (result.count !== 1) {
    throw new Error("O serviço não pertence a esta empresa.");
  }

  revalidatePath("/dashboard");
}
