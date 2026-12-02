import { getStripeClient } from "@/lib/stripe";
import type {
  AppointmentRefundCommand,
  RefundRequestStatus,
} from "@/lib/payment-types";
import { requestMercadoPagoRefund } from "@/services/mercado-pago-payment.service";

export async function requestAppointmentRefund(
  command: AppointmentRefundCommand,
): Promise<RefundRequestStatus> {
  if (command.provider === "MERCADO_PAGO") {
    return requestMercadoPagoRefund(
      command.companyId,
      command.appointmentId,
      command.paymentId,
    );
  }

  const refund = await getStripeClient().refunds.create(
    { payment_intent: command.paymentIntentId },
    { stripeAccount: command.stripeAccountId },
  );
  if (refund.status === "succeeded") {
    return "succeeded";
  }
  if (refund.status === "pending") {
    return "pending";
  }
  throw new Error(`O provedor não concluiu o estorno (status: ${refund.status}).`);
}
