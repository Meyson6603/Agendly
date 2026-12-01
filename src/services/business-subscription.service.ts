import { randomUUID } from "node:crypto";
import {
  BusinessSignupCheckoutStartingError,
  BusinessSignupConflictError,
  BusinessSignupProcessingError,
  PaymentConfigurationError,
} from "@/lib/domain-errors";
import { businessPlans } from "@/lib/business-plans";
import { getAppOrigin, getStripeClient } from "@/lib/stripe";
import { createCompanySlug } from "@/lib/company-slug";
import type { RegisterInput } from "@/lib/schemas/auth";
import { findUserForCredentials } from "@/repositories/user.repository";
import {
  createPendingBusinessSignup,
  findBusinessSignupByCheckoutSession,
  findBusinessSignupByEmail,
  isBusinessSlugInUse,
  reserveBusinessSignupCheckout,
  saveBusinessSignupCheckout,
  updatePendingBusinessSignup,
} from "@/repositories/business-signup.repository";
import { findCompanySubscription } from "@/repositories/business-subscription.repository";

type BusinessSignupInput = Omit<RegisterInput, "terms">;
type PendingBusinessSignup = NonNullable<
  Awaited<ReturnType<typeof findBusinessSignupByEmail>>
>;

function isSameSignup(
  existing: NonNullable<Awaited<ReturnType<typeof findBusinessSignupByEmail>>>,
  input: BusinessSignupInput,
  slug: string,
) {
  return (
    existing.ownerUser.name === input.name &&
    existing.companyName === input.businessName &&
    existing.slug === slug &&
    existing.category === input.category &&
    existing.plan === input.plan
  );
}

export async function startBusinessSignupCheckout(input: BusinessSignupInput) {
  if (!process.env.STRIPE_SUBSCRIPTION_WEBHOOK_SECRET?.trim()) {
    throw new PaymentConfigurationError(
      "Configure STRIPE_SUBSCRIPTION_WEBHOOK_SECRET antes de habilitar o cadastro.",
    );
  }

  const stripe = getStripeClient();
  const origin = getAppOrigin();
  const existing = await findBusinessSignupByEmail(input.email);
  if (existing?.companyId || existing?.status === "PROVISIONED") {
    throw new BusinessSignupConflictError(
      "email",
      "Este e-mail já possui uma empresa. Entre com Google.",
    );
  }

  const slug =
    input.slug ??
    (existing && input.slug === null
      ? existing.slug
      : createCompanySlug(input.businessName));
  if (await isBusinessSlugInUse(slug, existing?.id)) {
    throw new BusinessSignupConflictError(
      "slug",
      "Este endereço já está sendo usado. Escolha outro.",
    );
  }

  if (existing?.stripeCheckoutSessionId) {
    const previousSession = await stripe.checkout.sessions.retrieve(
      existing.stripeCheckoutSessionId,
    );
    if (previousSession.status === "complete" && existing.status !== "CANCELED") {
      throw new BusinessSignupProcessingError(previousSession.id);
    }
    if (
      previousSession.status === "open" &&
      isSameSignup(existing, input, slug) &&
      previousSession.url
    ) {
      return previousSession.url;
    }
    if (previousSession.status === "open") {
      await stripe.checkout.sessions.expire(previousSession.id);
    }
  }

  let signup: PendingBusinessSignup;
  let attemptId: string;
  if (
    existing?.status === "PENDING" &&
    existing.checkoutAttemptId &&
    !existing.stripeCheckoutSessionId
  ) {
    if (!isSameSignup(existing, input, slug)) {
      throw new BusinessSignupCheckoutStartingError();
    }
    signup = existing;
    attemptId = existing.checkoutAttemptId;
  } else {
    const signupInput = { ...input, slug };
    const pendingSignup = existing
      ? await updatePendingBusinessSignup(existing.id, signupInput)
      : await createNewSignup(signupInput);
    if (!pendingSignup) {
      throw new BusinessSignupCheckoutStartingError();
    }
    signup = pendingSignup;
    attemptId = randomUUID();
    const reservation = await reserveBusinessSignupCheckout(signup.id, attemptId);
    if (reservation.count !== 1) {
      throw new BusinessSignupCheckoutStartingError();
    }
  }

  const plan = businessPlans[signup.plan];
  const session = await stripe.checkout.sessions.create(
    {
      mode: "subscription",
      allowed_payment_method_types: ["card", "pix"],
      payment_method_options: {
        pix: {
          mandate_options: {
            amount: plan.priceCents,
            payment_schedule: "monthly",
          },
        },
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "brl",
            unit_amount: plan.priceCents,
            recurring: { interval: "month" },
            product_data: {
              name: `Agendly ${plan.name}`,
              description: `${plan.summary} · cobrança mensal`,
            },
          },
        },
      ],
      customer_email: input.email,
      client_reference_id: signup.id,
      success_url: `${origin}/cadastro/confirmacao?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cadastro?checkout=cancelled`,
      metadata: {
        businessSignupId: signup.id,
        checkoutAttemptId: attemptId,
      },
      subscription_data: {
        metadata: {
          businessSignupId: signup.id,
          checkoutAttemptId: attemptId,
        },
      },
    },
    { idempotencyKey: `business-signup:${signup.id}:${attemptId}` },
  );

  if (!session.url) {
    throw new Error("O Stripe não retornou o endereço de assinatura.");
  }

  const saved = await saveBusinessSignupCheckout(signup.id, session.id, attemptId);
  if (saved.count !== 1) {
    throw new BusinessSignupCheckoutStartingError();
  }
  return session.url;
}

async function createNewSignup(input: BusinessSignupInput & { slug: string }) {
  const existingUser = await findUserForCredentials(input.email);
  if (existingUser) {
    throw new BusinessSignupConflictError(
      "email",
      "Este e-mail já possui uma conta. Entre com Google ou use outro e-mail.",
    );
  }

  return createPendingBusinessSignup(input);
}

export function getBusinessSignupStatus(sessionId: string) {
  return findBusinessSignupByCheckoutSession(sessionId);
}

export async function createBusinessBillingPortalSession(companyId: string) {
  const company = await findCompanySubscription(companyId);
  if (!company?.stripeCustomerId) {
    throw new PaymentConfigurationError(
      "Não há uma assinatura ativa vinculada a esta empresa.",
    );
  }

  const session = await getStripeClient().billingPortal.sessions.create({
    customer: company.stripeCustomerId,
    return_url: `${getAppOrigin()}/dashboard`,
  });
  return session.url;
}
