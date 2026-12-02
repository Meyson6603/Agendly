import { z } from "zod";
import { PaymentAccountNotReadyError } from "@/lib/domain-errors";
import { mercadoPagoApiRequest } from "@/lib/mercado-pago/api";
import { getMercadoPagoConfig } from "@/lib/mercado-pago/config";
import { findAppointmentForPayment } from "@/repositories/appointment.repository";
import { saveMercadoPagoPreference } from "@/repositories/mercado-pago-appointment.repository";
import { getMercadoPagoAccessToken } from "@/services/mercado-pago-connection.service";

const preferenceResponseSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  init_point: z.string().url(),
  sandbox_init_point: z.string().url().optional(),
});

const refundResponseSchema = z.object({
  status: z.string(),
});

export async function createMercadoPagoAppointmentCheckout(
  appointmentId: string,
): Promise<string> {
  const appointment = await findAppointmentForPayment(appointmentId);
  if (
    !appointment ||
    appointment.status !== "PENDING_PAYMENT" ||
    appointment.paymentProvider !== "MERCADO_PAGO" ||
    !appointment.customer ||
    !appointment.company.mercadoPagoUserId
  ) {
    throw new PaymentAccountNotReadyError();
  }

  const accessToken = await getMercadoPagoAccessToken(appointment.companyId);
  const config = getMercadoPagoConfig();
  const origin = new URL(config.redirectUri).origin;
  const now = new Date();
  const response = await mercadoPagoApiRequest("/checkout/preferences", accessToken, {
    method: "POST",
    body: {
      items: [
        {
          id: appointment.serviceId,
          title: appointment.service.name,
          description: `Atendimento com ${appointment.professional.name} em ${appointment.company.name}`,
          quantity: 1,
          currency_id: "BRL",
          unit_price: appointment.priceCents / 100,
        },
      ],
      payer: { email: appointment.customer.email },
      external_reference: appointment.id,
      metadata: {
        appointment_id: appointment.id,
        company_id: appointment.companyId,
      },
      back_urls: {
        success: `${origin}/cliente?checkout=success`,
        pending: `${origin}/cliente?checkout=pending`,
        failure: `${origin}/${appointment.company.slug}?payment=failed`,
      },
      auto_return: "approved",
      notification_url: `${origin}/api/webhooks/mercado-pago`,
      expires: true,
      expiration_date_from: now.toISOString(),
      expiration_date_to: new Date(now.getTime() + 30 * 60_000).toISOString(),
    },
  });
  const parsed = preferenceResponseSchema.safeParse(response);
  if (!parsed.success) {
    throw new Error("O Mercado Pago não retornou um checkout válido.");
  }

  const checkoutUrl = config.sandbox
    ? parsed.data.sandbox_init_point
    : parsed.data.init_point;
  if (!checkoutUrl) {
    throw new Error("O Mercado Pago não retornou o endereço de checkout esperado.");
  }

  const saved = await saveMercadoPagoPreference(appointment.id, {
    id: parsed.data.id,
    checkoutUrl,
  });
  if (saved.count !== 1) {
    throw new Error("Não foi possível vincular o checkout ao agendamento.");
  }
  return checkoutUrl;
}

export async function requestMercadoPagoRefund(
  companyId: string,
  appointmentId: string,
  paymentId: string,
): Promise<"pending" | "succeeded"> {
  const accessToken = await getMercadoPagoAccessToken(companyId);
  const response = await mercadoPagoApiRequest(
    `/v1/payments/${encodeURIComponent(paymentId)}/refunds`,
    accessToken,
    {
      method: "POST",
      body: {},
      idempotencyKey: `agendly-refund-${appointmentId}`,
    },
  );
  const parsed = refundResponseSchema.safeParse(response);
  if (!parsed.success) {
    throw new Error("O Mercado Pago retornou uma resposta de estorno inválida.");
  }
  if (parsed.data.status === "approved") {
    return "succeeded";
  }
  if (parsed.data.status === "pending") {
    return "pending";
  }
  throw new Error("O Mercado Pago não concluiu o estorno solicitado.");
}
