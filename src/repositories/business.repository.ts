import { getPrismaClient } from "@/lib/prisma";

export function findBusinessWorkspace(companyId: string) {
  return getPrismaClient().company.findUnique({
    where: { id: companyId },
    select: {
      id: true,
      slug: true,
      name: true,
      status: true,
      timeZone: true,
      businessPlan: true,
      subscriptionStatus: true,
      stripeAccountId: true,
      mercadoPagoUserId: true,
      services: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          durationMinutes: true,
          priceCents: true,
          isActive: true,
        },
      },
      professionals: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          isActive: true,
          workingHours: {
            orderBy: { dayOfWeek: "asc" },
            select: {
              id: true,
              dayOfWeek: true,
              openMinute: true,
              closeMinute: true,
            },
          },
        },
      },
      appointments: {
        where: {
          OR: [
            {
              status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
              startsAt: { gte: new Date() },
            },
            { status: "CANCELLED", paymentStatus: "REFUND_FAILED" },
          ],
        },
        orderBy: { startsAt: "asc" },
        take: 50,
        select: {
          id: true,
          startsAt: true,
          endsAt: true,
          priceCents: true,
          status: true,
          paymentStatus: true,
          service: { select: { name: true } },
          professional: { select: { name: true } },
          customer: { select: { name: true, email: true } },
        },
      },
    },
  });
}

export function createBusinessService(data: {
  companyId: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceCents: number;
}) {
  return getPrismaClient().service.create({ data });
}

export function setServiceActive(
  companyId: string,
  serviceId: string,
  isActive: boolean,
) {
  return getPrismaClient().service.updateMany({
    where: { id: serviceId, companyId },
    data: { isActive },
  });
}

export function createBusinessProfessional(data: {
  companyId: string;
  name: string;
  maxProfessionals: number;
}) {
  return getPrismaClient().$transaction(
    async (transaction) => {
      const activeCount = await transaction.professional.count({
        where: { companyId: data.companyId, isActive: true },
      });
      if (activeCount >= data.maxProfessionals) {
        return null;
      }

      return transaction.professional.create({
        data: { companyId: data.companyId, name: data.name },
      });
    },
    { isolationLevel: "Serializable" },
  );
}

export function setProfessionalActive(
  companyId: string,
  professionalId: string,
  isActive: boolean,
) {
  return getPrismaClient().professional.updateMany({
    where: { id: professionalId, companyId },
    data: { isActive },
  });
}

export function upsertProfessionalHours(data: {
  companyId: string;
  professionalId: string;
  dayOfWeek: number;
  openMinute: number;
  closeMinute: number;
}) {
  return getPrismaClient().workingHours.upsert({
    where: {
      professionalId_dayOfWeek: {
        professionalId: data.professionalId,
        dayOfWeek: data.dayOfWeek,
      },
    },
    create: data,
    update: {
      openMinute: data.openMinute,
      closeMinute: data.closeMinute,
    },
  });
}

export function deleteProfessionalHours(
  companyId: string,
  professionalId: string,
  dayOfWeek: number,
) {
  return getPrismaClient().workingHours.deleteMany({
    where: { companyId, professionalId, dayOfWeek },
  });
}

export function findProfessionalForCompany(companyId: string, professionalId: string) {
  return getPrismaClient().professional.findFirst({
    where: { id: professionalId, companyId, isActive: true },
    select: { id: true },
  });
}

export function findCompanyStripeDetails(companyId: string) {
  return getPrismaClient().company.findUnique({
    where: { id: companyId, status: "ACTIVE" },
    select: {
      id: true,
      name: true,
      contactEmail: true,
      stripeAccountId: true,
    },
  });
}

export function saveCompanyStripeAccount(companyId: string, stripeAccountId: string) {
  return getPrismaClient().company.update({
    where: { id: companyId },
    data: { stripeAccountId },
  });
}

export function findBusinessAppointment(companyId: string, appointmentId: string) {
  return getPrismaClient().appointment.findFirst({
    where: { id: appointmentId, companyId },
    select: {
      id: true,
      status: true,
      paymentStatus: true,
      paymentProvider: true,
      stripePaymentIntentId: true,
      mercadoPagoPaymentId: true,
      stripeCheckoutSessionId: true,
      company: { select: { stripeAccountId: true } },
    },
  });
}

export function claimAppointmentRefund(companyId: string, appointmentId: string) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: appointmentId,
      companyId,
      status: "CONFIRMED",
      paymentStatus: "PAID",
    },
    data: { status: "CANCELLED", paymentStatus: "REFUND_PENDING" },
  });
}

export function markAppointmentRefundFailed(companyId: string, appointmentId: string) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: appointmentId,
      companyId,
      status: "CANCELLED",
      paymentStatus: "REFUND_PENDING",
    },
    data: { paymentStatus: "REFUND_FAILED" },
  });
}

export function markAppointmentRefunded(companyId: string, appointmentId: string) {
  return getPrismaClient().appointment.update({
    where: { id: appointmentId, companyId },
    data: { status: "CANCELLED", paymentStatus: "REFUNDED" },
  });
}

export function findBusinessRefund(companyId: string, appointmentId: string) {
  return getPrismaClient().appointment.findFirst({
    where: {
      id: appointmentId,
      companyId,
      status: "CANCELLED",
      paymentStatus: "REFUND_FAILED",
    },
    select: {
      id: true,
      paymentProvider: true,
      stripePaymentIntentId: true,
      mercadoPagoPaymentId: true,
      company: { select: { stripeAccountId: true } },
    },
  });
}

export function claimBusinessRefund(companyId: string, appointmentId: string) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: appointmentId,
      companyId,
      status: "CANCELLED",
      paymentStatus: "REFUND_FAILED",
    },
    data: { paymentStatus: "REFUND_PENDING" },
  });
}
