import {
  findAppointmentForPayment,
  saveAppointmentCheckoutSession,
} from "@/repositories/appointment.repository";
import {
  findCompanyStripeDetails,
  saveCompanyStripeAccount,
} from "@/repositories/business.repository";
import { PaymentAccountNotReadyError } from "@/lib/domain-errors";
import { getAppOrigin, getStripeClient } from "@/lib/stripe";

export async function createConnectedAccountOnboardingLink(companyId: string) {
  const company = await findCompanyStripeDetails(companyId);
  if (!company) {
    throw new Error("Não foi possível localizar a empresa ativa.");
  }

  const stripe = getStripeClient();
  let stripeAccountId = company.stripeAccountId;

  if (!stripeAccountId) {
    const account = await stripe.accounts.create(
      {
        type: "express",
        country: "BR",
        email: company.contactEmail,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: { companyId: company.id },
      },
      { idempotencyKey: `connect-account-${company.id}` },
    );
    stripeAccountId = account.id;
    await saveCompanyStripeAccount(company.id, stripeAccountId);
  }

  const origin = getAppOrigin();
  const accountLink = await stripe.accountLinks.create({
    account: stripeAccountId,
    refresh_url: `${origin}/dashboard?payments=refresh`,
    return_url: `${origin}/dashboard?payments=return`,
    type: "account_onboarding",
  });

  return accountLink.url;
}

export async function getConnectedAccountReadiness(stripeAccountId: string) {
  const account = await getStripeClient().accounts.retrieve(stripeAccountId);
  if (account.deleted) {
    return { canAcceptPayments: false, needsOnboarding: true };
  }

  return {
    canAcceptPayments: account.charges_enabled && account.payouts_enabled,
    needsOnboarding: !account.details_submitted,
  };
}

export async function createAppointmentCheckoutSession(
  appointmentId: string,
): Promise<string> {
  const appointment = await findAppointmentForPayment(appointmentId);
  if (
    !appointment ||
    appointment.status !== "PENDING_PAYMENT" ||
    !appointment.customer ||
    !appointment.company.slug ||
    !appointment.company.stripeAccountId
  ) {
    throw new Error("A empresa ainda não está configurada para receber pagamentos.");
  }

  const stripe = getStripeClient();
  const account = await stripe.accounts.retrieve(appointment.company.stripeAccountId);
  if (account.deleted || !account.charges_enabled || !account.payouts_enabled) {
    throw new PaymentAccountNotReadyError();
  }

  const origin = getAppOrigin();
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      allowed_payment_method_types: ["card", "pix"],
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: appointment.service.name,
              description: `Atendimento com ${appointment.professional.name} em ${appointment.company.name}`,
            },
            unit_amount: appointment.priceCents,
          },
          quantity: 1,
        },
      ],
      customer_email: appointment.customer.email,
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${origin}/cliente?checkout=success`,
      cancel_url: `${origin}/${appointment.company.slug}?payment=cancelled`,
      metadata: {
        appointmentId: appointment.id,
        companyId: appointment.companyId,
      },
    },
    {
      stripeAccount: appointment.company.stripeAccountId,
      idempotencyKey: `appointment-checkout-${appointment.id}`,
    },
  );

  if (!session.url) {
    throw new Error("O provedor não retornou um endereço de pagamento.");
  }

  try {
    const saved = await saveAppointmentCheckoutSession(appointment.id, session.id);
    if (saved.count !== 1) {
      throw new Error("Não foi possível vincular o pagamento ao agendamento.");
    }
  } catch (error) {
    try {
      await stripe.checkout.sessions.expire(
        session.id,
        {},
        { stripeAccount: appointment.company.stripeAccountId },
      );
    } catch (expirationError) {
      throw new AggregateError(
        [error, expirationError],
        "O pagamento não pôde ser vinculado nem expirado com segurança.",
      );
    }
    throw error;
  }
  return session.url;
}

export async function requestConnectedAccountRefund(
  paymentIntentId: string,
  stripeAccountId: string,
): Promise<"pending" | "succeeded"> {
  const refund = await getStripeClient().refunds.create(
    { payment_intent: paymentIntentId },
    { stripeAccount: stripeAccountId },
  );

  if (refund.status === "succeeded") {
    return "succeeded";
  }
  if (refund.status === "pending") {
    return "pending";
  }
  throw new Error(`O provedor não concluiu o estorno (status: ${refund.status}).`);
}
