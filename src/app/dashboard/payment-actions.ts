"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PaymentConfigurationError } from "@/lib/domain-errors";
import {
  cancelBusinessAppointment,
  retryBusinessRefund,
} from "@/services/business.service";
import {
  createConnectedAccountOnboardingLink,
  requestConnectedAccountRefund,
} from "@/services/payment.service";
import { requireBusinessAccount } from "@/services/admin-auth.service";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

export async function connectPaymentsAction(
  _previousState: SchedulingFormState,
  _formData: FormData,
): Promise<SchedulingFormState> {
  const account = await requireBusinessAccount();
  try {
    const url = await createConnectedAccountOnboardingLink(account.companyId);
    redirect(url);
  } catch (error) {
    if (error instanceof PaymentConfigurationError) {
      return { message: error.message };
    }
    throw error;
  }
}

export async function cancelAppointmentAction(formData: FormData): Promise<void> {
  const { companyId } = await requireBusinessAccount();
  const appointmentId = formData.get("appointmentId");
  if (typeof appointmentId !== "string" || !appointmentId) {
    throw new Error("Agendamento inválido.");
  }

  const cancelled = await cancelBusinessAppointment(
    companyId,
    appointmentId,
    requestConnectedAccountRefund,
  );
  if (!cancelled) {
    throw new Error("Este agendamento não pode ser cancelado.");
  }

  revalidatePath("/dashboard");
}

export async function retryRefundAction(formData: FormData): Promise<void> {
  const { companyId } = await requireBusinessAccount();
  const appointmentId = formData.get("appointmentId");
  if (typeof appointmentId !== "string" || !appointmentId) {
    throw new Error("Agendamento inválido.");
  }

  const retried = await retryBusinessRefund(
    companyId,
    appointmentId,
    requestConnectedAccountRefund,
  );
  if (!retried) {
    throw new Error("Não foi possível localizar o estorno para repetir.");
  }

  revalidatePath("/dashboard");
}
