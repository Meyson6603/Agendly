import Stripe from "stripe";
import type { SubscriptionStatusValue } from "@/lib/business-plans";
import { expirePendingBusinessSignupCheckout } from "@/repositories/business-signup.repository";
import { updateBusinessSubscription } from "@/repositories/business-subscription.repository";
import { getStripeClient } from "@/lib/stripe";

export function mapSubscriptionStatus(
  status: Stripe.Subscription.Status,
): SubscriptionStatusValue {
  switch (status) {
    case "active":
      return "ACTIVE";
    case "past_due":
      return "PAST_DUE";
    case "canceled":
      return "CANCELED";
    case "unpaid":
      return "UNPAID";
    case "incomplete":
      return "INCOMPLETE";
    case "incomplete_expired":
      return "INCOMPLETE_EXPIRED";
    case "paused":
      return "PAUSED";
    case "trialing":
      return "TRIALING";
    default:
      throw new Error(`Status de assinatura Stripe não suportado: ${status}`);
  }
}

export async function syncBusinessSubscription(subscription: Stripe.Subscription) {
  const currentSubscription = await getStripeClient().subscriptions.retrieve(
    subscription.id,
  );
  const signupId = currentSubscription.metadata.businessSignupId;
  const attemptId = currentSubscription.metadata.checkoutAttemptId;
  const customerId =
    typeof currentSubscription.customer === "string"
      ? currentSubscription.customer
      : currentSubscription.customer?.id;

  if (!signupId || !attemptId || !customerId) {
    return false;
  }

  return updateBusinessSubscription({
    signupId,
    attemptId,
    subscriptionId: currentSubscription.id,
    customerId,
    status: mapSubscriptionStatus(currentSubscription.status),
  });
}

export async function processBusinessSubscriptionCheckout(
  session: Stripe.Checkout.Session,
) {
  const signupId = session.metadata?.businessSignupId;
  const attemptId = session.metadata?.checkoutAttemptId;
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;

  if (
    session.mode !== "subscription" ||
    !signupId ||
    !attemptId ||
    !subscriptionId ||
    session.status !== "complete"
  ) {
    return false;
  }

  const subscription = await getStripeClient().subscriptions.retrieve(subscriptionId);
  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer?.id;
  if (!customerId) {
    return false;
  }

  return updateBusinessSubscription({
    signupId,
    attemptId,
    subscriptionId: subscription.id,
    customerId,
    status: mapSubscriptionStatus(subscription.status),
    checkoutSessionId: session.id,
  });
}

export async function expireBusinessSignupCheckout(session: Stripe.Checkout.Session) {
  const signupId = session.metadata?.businessSignupId;
  const attemptId = session.metadata?.checkoutAttemptId;
  if (!signupId || !attemptId) {
    return false;
  }

  const result = await expirePendingBusinessSignupCheckout(
    signupId,
    attemptId,
    session.id,
  );
  return result.count === 1;
}
