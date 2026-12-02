import {
  findCustomerAppointments,
  findCustomerPendingCheckout,
} from "@/repositories/customer.repository";
import { getStripeClient } from "@/lib/stripe";

export function getCustomerAppointments(customerId: string) {
  return findCustomerAppointments(customerId);
}

export async function getCustomerCheckoutUrl(customerId: string, appointmentId: string) {
  const appointment = await findCustomerPendingCheckout(customerId, appointmentId);
  if (appointment?.paymentProvider === "MERCADO_PAGO") {
    return appointment.mercadoPagoCheckoutUrl;
  }

  const sessionId = appointment?.stripeCheckoutSessionId;
  const stripeAccountId = appointment?.company.stripeAccountId;
  if (!sessionId || !stripeAccountId) {
    return null;
  }

  const session = await getStripeClient().checkout.sessions.retrieve(
    sessionId,
    {},
    { stripeAccount: stripeAccountId },
  );

  return session.status === "open" ? session.url : null;
}
