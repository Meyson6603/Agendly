import { NextResponse } from "next/server";
import Stripe from "stripe";
import { PaymentConfigurationError } from "@/lib/domain-errors";
import {
  processStripeSubscriptionWebhookEvent,
  verifyStripeSubscriptionWebhook,
} from "@/services/stripe-webhook.service";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Assinatura ausente." }, { status: 400 });
  }

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = verifyStripeSubscriptionWebhook(payload, signature);
  } catch (error) {
    if (error instanceof PaymentConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof Error && error.name === "StripeSignatureVerificationError") {
      return NextResponse.json({ error: "Assinatura inválida." }, { status: 400 });
    }
    throw error;
  }

  await processStripeSubscriptionWebhookEvent(event);
  return NextResponse.json({ received: true });
}
