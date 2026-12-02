"use server";

import { revalidatePath } from "next/cache";
import {
  cancelBusinessAppointment,
  retryBusinessRefund,
} from "@/services/business.service";
import { requestAppointmentRefund } from "@/services/payment.service";
import { requireBusinessAccount } from "@/services/admin-auth.service";

export async function cancelAppointmentAction(formData: FormData): Promise<void> {
  const { companyId } = await requireBusinessAccount();
  const appointmentId = formData.get("appointmentId");
  if (typeof appointmentId !== "string" || !appointmentId) {
    throw new Error("Agendamento inválido.");
  }

  const cancelled = await cancelBusinessAppointment(
    companyId,
    appointmentId,
    requestAppointmentRefund,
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
    requestAppointmentRefund,
  );
  if (!retried) {
    throw new Error("Não foi possível localizar o estorno para repetir.");
  }

  revalidatePath("/dashboard");
}
