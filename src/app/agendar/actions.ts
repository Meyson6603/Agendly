"use server";

import { redirect } from "next/navigation";
import {
  BookingUnavailableError,
  PaymentAccountNotReadyError,
  PaymentConfigurationError,
} from "@/lib/domain-errors";
import { MercadoPagoApiError } from "@/lib/mercado-pago/api";
import { createAppointmentSchema } from "@/lib/schemas/scheduling";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";
import { requireCustomerAccount } from "@/services/admin-auth.service";
import { createAppointmentCheckout } from "@/services/appointment.service";

export async function createAppointmentAction(
  _previousState: SchedulingFormState,
  formData: FormData,
): Promise<SchedulingFormState> {
  const account = await requireCustomerAccount();
  const result = createAppointmentSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!result.success) {
    return { message: "Selecione um horário disponível." };
  }

  try {
    const checkoutUrl = await createAppointmentCheckout(result.data, account.id);
    redirect(checkoutUrl);
  } catch (error) {
    if (error instanceof BookingUnavailableError) {
      return { message: error.message };
    }
    if (error instanceof PaymentConfigurationError) {
      return { message: "Os pagamentos ainda não estão configurados." };
    }
    if (error instanceof PaymentAccountNotReadyError) {
      return { message: error.message };
    }
    if (error instanceof MercadoPagoApiError) {
      return {
        message:
          "O Mercado Pago não conseguiu iniciar o pagamento. Verifique a conta conectada e tente novamente.",
      };
    }
    throw error;
  }
}
