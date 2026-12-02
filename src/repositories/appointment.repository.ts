import type { Prisma } from "@/generated/prisma/client";
import {
  buildAvailableSlots,
  getLocalDayRange,
  getUtcWeekday,
} from "@/lib/booking/availability";
import { getPrismaClient } from "@/lib/prisma";

const blockingStatuses = ["PENDING_PAYMENT", "CONFIRMED"] as const;

export async function findPublicBookingPage(slug: string) {
  return getPrismaClient().company.findUnique({
    where: {
      slug,
      status: "ACTIVE",
      subscriptionStatus: { in: ["ACTIVE", "TRIALING", "PAST_DUE"] },
    },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      phone: true,
      timeZone: true,
      mercadoPagoUserId: true,
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          durationMinutes: true,
          priceCents: true,
        },
      },
      professionals: {
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      },
    },
  });
}

export async function findSlotsInTransaction(
  transaction: Prisma.TransactionClient,
  input: {
    companyId: string;
    serviceId: string;
    professionalId: string;
    date: string;
  },
) {
  const [company, service, professional] = await Promise.all([
    transaction.company.findUnique({
      where: {
        id: input.companyId,
        status: "ACTIVE",
        subscriptionStatus: { in: ["ACTIVE", "TRIALING", "PAST_DUE"] },
      },
      select: { timeZone: true },
    }),
    transaction.service.findFirst({
      where: {
        id: input.serviceId,
        companyId: input.companyId,
        isActive: true,
      },
      select: { durationMinutes: true },
    }),
    transaction.professional.findFirst({
      where: {
        id: input.professionalId,
        companyId: input.companyId,
        isActive: true,
      },
      select: { id: true },
    }),
  ]);

  if (!company || !service || !professional) {
    return null;
  }

  const dayOfWeek = getUtcWeekday(input.date);
  const hours = await transaction.workingHours.findUnique({
    where: {
      professionalId_dayOfWeek: {
        professionalId: input.professionalId,
        dayOfWeek,
      },
    },
    select: { openMinute: true, closeMinute: true },
  });
  if (!hours) {
    return [];
  }

  const range = getLocalDayRange(input.date, company.timeZone);
  const busyIntervals = await transaction.appointment.findMany({
    where: {
      professionalId: input.professionalId,
      startsAt: { lt: range.end },
      endsAt: { gt: range.start },
      status: { in: [...blockingStatuses] },
    },
    select: { startsAt: true, endsAt: true },
  });

  return buildAvailableSlots({
    date: input.date,
    openMinute: hours.openMinute,
    closeMinute: hours.closeMinute,
    durationMinutes: service.durationMinutes,
    timeZone: company.timeZone,
    busyIntervals,
  });
}

export function findAvailableSlots(input: {
  companyId: string;
  serviceId: string;
  professionalId: string;
  date: string;
}) {
  return getPrismaClient().$transaction((transaction) =>
    findSlotsInTransaction(transaction, input),
  );
}

export function createAppointmentHold(
  transaction: Prisma.TransactionClient,
  data: {
    companyId: string;
    serviceId: string;
    professionalId: string;
    customerId: string;
    startsAt: Date;
    endsAt: Date;
    priceCents: number;
    paymentProvider: "STRIPE" | "MERCADO_PAGO";
  },
) {
  return transaction.appointment.create({ data });
}

export function findAppointmentForPayment(appointmentId: string) {
  return getPrismaClient().appointment.findUnique({
    where: { id: appointmentId },
    select: {
      id: true,
      companyId: true,
      serviceId: true,
      professionalId: true,
      customerId: true,
      startsAt: true,
      endsAt: true,
      priceCents: true,
      status: true,
      paymentStatus: true,
      paymentProvider: true,
      company: {
        select: {
          slug: true,
          name: true,
          stripeAccountId: true,
          mercadoPagoUserId: true,
          timeZone: true,
        },
      },
      service: { select: { name: true } },
      professional: { select: { name: true } },
      customer: { select: { email: true, name: true } },
    },
  });
}

export function saveAppointmentCheckoutSession(
  appointmentId: string,
  checkoutSessionId: string,
) {
  return getPrismaClient().appointment.updateMany({
    where: { id: appointmentId },
    data: { stripeCheckoutSessionId: checkoutSessionId },
  });
}

export function confirmAppointmentPayment(data: {
  appointmentId: string;
  companyId: string;
  paymentIntentId: string;
}) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: data.appointmentId,
      companyId: data.companyId,
      paymentProvider: "STRIPE",
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
    },
    data: {
      status: "CONFIRMED",
      paymentStatus: "PAID",
      stripePaymentIntentId: data.paymentIntentId,
    },
  });
}

export function failAppointmentPayment(appointmentId: string, companyId: string) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: appointmentId,
      companyId,
      paymentProvider: "STRIPE",
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
    },
    data: { status: "CANCELLED", paymentStatus: "FAILED" },
  });
}

export function markRefundCompleteForPaymentIntent(
  paymentIntentId: string,
  stripeAccountId: string,
) {
  return getPrismaClient().appointment.updateMany({
    where: {
      stripePaymentIntentId: paymentIntentId,
      company: { stripeAccountId },
    },
    data: { status: "CANCELLED", paymentStatus: "REFUNDED" },
  });
}

export function markRefundFailedForPaymentIntent(
  paymentIntentId: string,
  stripeAccountId: string,
) {
  return getPrismaClient().appointment.updateMany({
    where: {
      stripePaymentIntentId: paymentIntentId,
      paymentStatus: "REFUND_PENDING",
      company: { stripeAccountId },
    },
    data: { paymentStatus: "REFUND_FAILED" },
  });
}
