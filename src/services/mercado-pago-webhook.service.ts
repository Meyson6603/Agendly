import { z } from "zod";
import { mercadoPagoApiRequest } from "@/lib/mercado-pago/api";
import { findCompanyByMercadoPagoUserId } from "@/repositories/mercado-pago.repository";
import { findAppointmentForPayment } from "@/repositories/appointment.repository";
import {
  confirmMercadoPagoAppointmentPayment,
  failMercadoPagoAppointmentPayment,
  markMercadoPagoRefundComplete,
} from "@/repositories/mercado-pago-appointment.repository";
import { getMercadoPagoAccessToken } from "@/services/mercado-pago-connection.service";

const paymentSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  collector_id: z.union([z.string(), z.number()]).transform(String),
  external_reference: z.string().nullable().optional(),
  transaction_amount: z.number().nonnegative(),
  currency_id: z.string(),
  status: z.string(),
});

export const mercadoPagoNotificationSchema = z.object({
  type: z.string().optional(),
  topic: z.string().optional(),
  user_id: z.union([z.string(), z.number()]).optional(),
  data: z.object({ id: z.union([z.string(), z.number()]).transform(String) }).optional(),
});

export async function processMercadoPagoPaymentNotification(input: {
  dataId: string;
  userId: string;
}): Promise<void> {
  const company = await findCompanyByMercadoPagoUserId(input.userId);
  if (!company) {
    return;
  }
  const token = await getMercadoPagoAccessToken(company.id);
  const response = await mercadoPagoApiRequest(
    `/v1/payments/${encodeURIComponent(input.dataId)}`,
    token,
  );
  const parsed = paymentSchema.safeParse(response);
  if (!parsed.success) {
    throw new Error("O Mercado Pago retornou dados de pagamento inválidos.");
  }

  const payment = parsed.data;
  if (payment.id !== input.dataId || payment.collector_id !== input.userId) {
    return;
  }
  if (payment.status === "refunded") {
    await markMercadoPagoRefundComplete(company.id, payment.id);
    return;
  }
  if (!payment.external_reference) {
    return;
  }

  const appointment = await findAppointmentForPayment(payment.external_reference);
  if (
    !appointment ||
    appointment.companyId !== company.id ||
    appointment.paymentProvider !== "MERCADO_PAGO"
  ) {
    return;
  }

  if (
    Math.round(payment.transaction_amount * 100) !== appointment.priceCents ||
    payment.currency_id !== "BRL"
  ) {
    return;
  }

  if (payment.status === "approved") {
    await confirmMercadoPagoAppointmentPayment({
      appointmentId: appointment.id,
      companyId: company.id,
      paymentId: payment.id,
    });
  } else if (payment.status === "rejected" || payment.status === "cancelled") {
    await failMercadoPagoAppointmentPayment(appointment.id, company.id);
  } else if (payment.status === "pending") {
    return;
  }
}
