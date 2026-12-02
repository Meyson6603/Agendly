import { getPrismaClient } from "@/lib/prisma";

export function findCustomerAppointments(customerId: string) {
  return getPrismaClient().appointment.findMany({
    where: { customerId },
    orderBy: { startsAt: "desc" },
    take: 50,
    select: {
      id: true,
      startsAt: true,
      endsAt: true,
      priceCents: true,
      status: true,
      paymentStatus: true,
      stripeCheckoutSessionId: true,
      company: { select: { name: true, slug: true, timeZone: true } },
      service: { select: { name: true } },
      professional: { select: { name: true } },
    },
  });
}

export function findCustomerPendingCheckout(customerId: string, appointmentId: string) {
  return getPrismaClient().appointment.findFirst({
    where: {
      id: appointmentId,
      customerId,
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
    },
    select: {
      paymentProvider: true,
      stripeCheckoutSessionId: true,
      mercadoPagoCheckoutUrl: true,
      company: { select: { stripeAccountId: true } },
    },
  });
}
