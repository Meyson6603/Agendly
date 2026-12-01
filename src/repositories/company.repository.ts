import type { Prisma } from "@/generated/prisma/client";
import { getPrismaClient } from "@/lib/prisma";

export function countCompanies() {
  return getPrismaClient().company.count({ where: { anonymizedAt: null } });
}

export function countActiveCompanies() {
  return getPrismaClient().company.count({
    where: { status: "ACTIVE", anonymizedAt: null },
  });
}

export function listRecentCompanies() {
  return getPrismaClient().company.findMany({
    where: { anonymizedAt: null },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      contactEmail: true,
      phone: true,
      status: true,
      subscriptionStatus: true,
      stripeSubscriptionId: true,
      deactivatedAt: true,
      createdAt: true,
    },
  });
}

export async function markCompanyInactive(companyId: string, now: Date) {
  const prisma = getPrismaClient();
  return prisma.$transaction(async (transaction) => {
    const company = await transaction.company.findUnique({
      where: { id: companyId },
      select: {
        id: true,
        status: true,
        deactivatedAt: true,
        anonymizedAt: true,
        stripeSubscriptionId: true,
        subscriptionStatus: true,
      },
    });

    if (!company) {
      return null;
    }

    if (company.anonymizedAt) {
      return company;
    }

    return transaction.company.update({
      where: { id: companyId },
      data: {
        status: "INACTIVE",
        deactivatedAt: company.status === "ACTIVE" ? now : (company.deactivatedAt ?? now),
      },
      select: {
        id: true,
        status: true,
        deactivatedAt: true,
        anonymizedAt: true,
        stripeSubscriptionId: true,
        subscriptionStatus: true,
      },
    });
  });
}

export function markCompanySubscriptionCanceled(companyId: string) {
  return getPrismaClient().company.updateMany({
    where: { id: companyId },
    data: { subscriptionStatus: "CANCELED" },
  });
}

export function findCompaniesDueForAnonymization(cutoff: Date, take: number) {
  return getPrismaClient().company.findMany({
    where: {
      status: "INACTIVE",
      deactivatedAt: { lte: cutoff },
      anonymizedAt: null,
      OR: [{ stripeSubscriptionId: null }, { subscriptionStatus: "CANCELED" }],
    },
    orderBy: { deactivatedAt: "asc" },
    take,
    select: { id: true },
  });
}

function getCompanyAnonymizationFilter(
  companyId: string,
  cutoff?: Date,
): Prisma.CompanyWhereInput {
  return {
    id: companyId,
    status: "INACTIVE",
    anonymizedAt: null,
    ...(cutoff ? { deactivatedAt: { lte: cutoff } } : {}),
    OR: [{ stripeSubscriptionId: null }, { subscriptionStatus: "CANCELED" }],
  };
}

async function anonymizeCompany(
  transaction: Prisma.TransactionClient,
  companyId: string,
  filter: Prisma.CompanyWhereInput,
  now: Date,
) {
  const company = await transaction.company.findFirst({
    where: filter,
    select: { id: true },
  });
  if (!company) {
    return false;
  }

  const customerAppointments = await transaction.appointment.findMany({
    where: { companyId },
    select: { customerId: true },
  });
  const companyUsers = await transaction.user.findMany({
    where: { companyId },
    select: { id: true },
  });
  const claim = await transaction.company.updateMany({
    where: filter,
    data: {
      name: "Empresa anonimizada",
      slug: `anonimizada-${companyId}`,
      category: "OTHER",
      contactEmail: `removida+${companyId}@example.invalid`,
      phone: null,
      anonymizedAt: now,
    },
  });
  if (claim.count !== 1) {
    return false;
  }

  await transaction.service.updateMany({
    where: { companyId },
    data: { name: "Serviço removido", description: null, isActive: false },
  });
  await transaction.professional.updateMany({
    where: { companyId },
    data: { name: "Profissional removido", isActive: false },
  });
  await transaction.businessSignup.updateMany({
    where: { companyId },
    data: {
      companyName: "Empresa anonimizada",
      slug: `anonimizada-${companyId}`,
      category: "OTHER",
      status: "CANCELED",
    },
  });
  await transaction.appointment.updateMany({
    where: { companyId },
    data: { customerId: null },
  });

  const affectedUserIds = new Set([
    ...companyUsers.map((user) => user.id),
    ...customerAppointments.flatMap((appointment) =>
      appointment.customerId ? [appointment.customerId] : [],
    ),
  ]);

  for (const userId of affectedUserIds) {
    await transaction.user.updateMany({
      where: { id: userId, appointments: { none: {} } },
      data: {
        name: "Conta anonimizada",
        email: `removida+${userId}@example.invalid`,
        passwordHash: null,
        termsAcceptedAt: null,
      },
    });
  }

  return true;
}

export function findCompanyForManualAnonymization(companyId: string) {
  return getPrismaClient().company.findUnique({
    where: { id: companyId },
    select: {
      id: true,
      status: true,
      anonymizedAt: true,
      stripeSubscriptionId: true,
      subscriptionStatus: true,
    },
  });
}

export function anonymizeInactiveCompanyNow(companyId: string, now: Date) {
  const filter = getCompanyAnonymizationFilter(companyId);
  return getPrismaClient().$transaction((transaction) =>
    anonymizeCompany(transaction, companyId, filter, now),
  );
}

export function anonymizeCompanyIfEligible(companyId: string, cutoff: Date, now: Date) {
  const filter = getCompanyAnonymizationFilter(companyId, cutoff);
  return getPrismaClient().$transaction((transaction) =>
    anonymizeCompany(transaction, companyId, filter, now),
  );
}
