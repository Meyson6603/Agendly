import { NextResponse, type NextRequest } from "next/server";
import { PaymentConfigurationError, PaymentAccountNotReadyError } from "@/lib/domain-errors";
import { MercadoPagoApiError } from "@/lib/mercado-pago/api";
import { getMercadoPagoConfig } from "@/lib/mercado-pago/config";
import { verifyMercadoPagoWebhookSignature } from "@/lib/mercado-pago/webhook-signature";
import {
  mercadoPagoNotificationSchema,
  processMercadoPagoPaymentNotification,
} from "@/services/mercado-pago-webhook.service";

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ error: "Notificação inválida." }, { status: 400 });
  }

  const parsed = mercadoPagoNotificationSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Notificação inválida." }, { status: 400 });
  }

  const notificationType =
    parsed.data.type ??
    parsed.data.topic ??
    request.nextUrl.searchParams.get("type") ??
    request.nextUrl.searchParams.get("topic");
  if (notificationType !== "payment") {
    return NextResponse.json({ received: true });
  }

  const bodyDataId = parsed.data.data?.id;
  const dataId = request.nextUrl.searchParams.get("data.id") ?? bodyDataId ?? null;
  const userId =
    parsed.data.user_id === undefined ? null : String(parsed.data.user_id);
  let config;
  try {
    config = getMercadoPagoConfig();
  } catch (error) {
    if (error instanceof PaymentConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }

  const validSignature = verifyMercadoPagoWebhookSignature({
    signature: request.headers.get("x-signature"),
    requestId: request.headers.get("x-request-id"),
    dataId,
    secret: config.webhookSecret,
  });
  if (!validSignature || !dataId || !userId) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  try {
    await processMercadoPagoPaymentNotification({ dataId, userId });
    return NextResponse.json({ received: true });
  } catch (error) {
    if (
      error instanceof PaymentConfigurationError ||
      error instanceof PaymentAccountNotReadyError ||
      error instanceof MercadoPagoApiError
    ) {
      return NextResponse.json({ error: "Notificação será reprocessada." }, { status: 503 });
    }
    throw error;
  }
}
