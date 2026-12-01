import Stripe from "stripe";
import {
  confirmAppointmentPayment,
  failAppointmentPayment,
  findAppointmentForPayment,
  markRefundFailedForPaymentIntent,
  markRefundCompleteForPaymentIntent,
} from "@/repositories/appointment.repository";
import { PaymentConfigurationError } from "@/lib/domain-errors";
import { getStripeClient } from "@/lib/stripe";
import {
  expireBusinessSignupCheckout,
  processBusinessSubscriptionCheckout,
  syncBusinessSubscription,
} from "@/services/business-subscription-webhook.service";

export async function processStripeWebhookEvent(event: Stripe.Event): Promise<void> {
  const stripeAccountId = event.account;
  if (!stripeAccountId) {
    return;
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    if (session.payment_status !== "paid") {
      return;
    }

    const appointmentId = session.metadata?.appointmentId;
    const appointment = appointmentId
      ? await findAppointmentForPayment(appointmentId)
      : null;
    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;

    if (
      appointment &&
      appointment.company.stripeAccountId === stripeAccountId &&
      paymentIntentId
    ) {
      await confirmAppointmentPayment({
        appointmentId: appointment.id,
        companyId: appointment.companyId,
        paymentIntentId,
      });
    }
    return;
  }

  if (
    event.type === "checkout.session.expired" ||
    event.type === "checkout.session.async_payment_failed"
  ) {
    const session = event.data.object;
    const appointmentId = session.metadata?.appointmentId;
    if (!appointmentId) {
      return;
    }
    const appointment = await findAppointmentForPayment(appointmentId);
    if (appointment?.company.stripeAccountId === stripeAccountId) {
      await failAppointmentPayment(appointment.id, appointment.companyId);
    }
    return;
  }

  if (event.type === "charge.refunded") {
    const charge = event.data.object;
    const paymentIntentId =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id;

    if (charge.refunded && charge.amount_refunded >= charge.amount && paymentIntentId) {
      await markRefundCompleteForPaymentIntent(paymentIntentId, stripeAccountId);
    }
    return;
  }

  if (event.type === "refund.failed") {
    const refund = event.data.object;
    const paymentIntentId =
      typeof refund.payment_intent === "string"
        ? refund.payment_intent
        : refund.payment_intent?.id;

    if (paymentIntentId) {
      await markRefundFailedForPaymentIntent(paymentIntentId, stripeAccountId);
    }
  }
}

export async function processStripeSubscriptionWebhookEvent(
  event: Stripe.Event,
): Promise<void> {
  if (event.account) {
    return;
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    await processBusinessSubscriptionCheckout(event.data.object);
    return;
  }

  if (
    event.type === "checkout.session.expired" ||
    event.type === "checkout.session.async_payment_failed"
  ) {
    await expireBusinessSignupCheckout(event.data.object);
    return;
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    await syncBusinessSubscription(event.data.object);
  }
}

export function verifyStripeWebhook(payload: string, signature: string): Stripe.Event {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    throw new PaymentConfigurationError(
      "Configure STRIPE_WEBHOOK_SECRET para validar webhooks.",
    );
  }

  return getStripeClient().webhooks.constructEvent(payload, signature, secret);
}

export function verifyStripeSubscriptionWebhook(
  payload: string,
  signature: string,
): Stripe.Event {
  const secret = process.env.STRIPE_SUBSCRIPTION_WEBHOOK_SECRET?.trim();
  if (!secret) {
    throw new PaymentConfigurationError(
      "Configure STRIPE_SUBSCRIPTION_WEBHOOK_SECRET para validar eventos de assinatura.",
    );
  }

  return getStripeClient().webhooks.constructEvent(payload, signature, secret);
}
