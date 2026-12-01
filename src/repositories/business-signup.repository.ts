import { getPrismaClient } from "@/lib/prisma";
import type { RegisterInput } from "@/lib/schemas/auth";

type PendingBusinessSignupInput = Omit<RegisterInput, "terms" | "slug"> & {
  slug: string;
};

const signupSelect = {
  id: true,
  ownerUserId: true,
  companyId: true,
  companyName: true,
  slug: true,
  category: true,
  plan: true,
  status: true,
  stripeCheckoutSessionId: true,
  checkoutAttemptId: true,
  ownerUser: { select: { id: true, name: true, email: true } },
} as const;

export function findBusinessSignupByEmail(email: string) {
  return getPrismaClient().businessSignup.findFirst({
    where: { ownerUser: { is: { email } } },
    select: signupSelect,
  });
}

export function findBusinessSignupById(id: string) {
  return getPrismaClient().businessSignup.findUnique({
    where: { id },
    select: signupSelect,
  });
}

export function findBusinessSignupByCheckoutSession(sessionId: string) {
  return getPrismaClient().businessSignup.findUnique({
    where: { stripeCheckoutSessionId: sessionId },
    select: {
      status: true,
      companyId: true,
      company: { select: { slug: true } },
    },
  });
}

export async function isBusinessSlugInUse(slug: string, exceptSignupId?: string) {
  const [company, signup] = await Promise.all([
    getPrismaClient().company.findUnique({
      where: { slug },
      select: { id: true },
    }),
    getPrismaClient().businessSignup.findFirst({
      where: {
        slug,
        ...(exceptSignupId ? { id: { not: exceptSignupId } } : {}),
      },
      select: { id: true },
    }),
  ]);
  return Boolean(company || signup);
}

export async function createPendingBusinessSignup(input: PendingBusinessSignupInput) {
  return getPrismaClient().$transaction(async (transaction) => {
    const owner = await transaction.user.create({
      data: {
        name: input.name,
        email: input.email,
        role: "BUSINESS_OWNER",
        termsAcceptedAt: new Date(),
      },
      select: { id: true },
    });

    return transaction.businessSignup.create({
      data: {
        ownerUserId: owner.id,
        companyName: input.businessName,
        slug: input.slug,
        category: input.category,
        plan: input.plan,
      },
      select: signupSelect,
    });
  });
}

export function updatePendingBusinessSignup(
  id: string,
  input: PendingBusinessSignupInput,
) {
  return getPrismaClient().$transaction(async (transaction) => {
    const existing = await transaction.businessSignup.findFirst({
      where: {
        id,
        status: { in: ["PENDING", "CANCELED"] },
        companyId: null,
      },
      select: { ownerUserId: true },
    });
    if (!existing) {
      return null;
    }

    const updated = await transaction.businessSignup.updateMany({
      where: {
        id,
        status: { in: ["PENDING", "CANCELED"] },
        companyId: null,
      },
      data: {
        companyName: input.businessName,
        slug: input.slug,
        category: input.category,
        plan: input.plan,
        status: "PENDING",
        stripeCheckoutSessionId: null,
        stripeSubscriptionId: null,
        stripeCustomerId: null,
        checkoutAttemptId: null,
      },
    });
    if (updated.count !== 1) {
      return null;
    }

    await transaction.user.update({
      where: { id: existing.ownerUserId },
      data: { name: input.name },
    });
    return transaction.businessSignup.findUniqueOrThrow({
      where: { id },
      select: signupSelect,
    });
  });
}

export function reserveBusinessSignupCheckout(id: string, attemptId: string) {
  return getPrismaClient().businessSignup.updateMany({
    where: {
      id,
      status: "PENDING",
      companyId: null,
      checkoutAttemptId: null,
    },
    data: { checkoutAttemptId: attemptId },
  });
}

export function saveBusinessSignupCheckout(
  id: string,
  sessionId: string,
  attemptId: string,
) {
  return getPrismaClient().businessSignup.updateMany({
    where: { id, status: "PENDING", checkoutAttemptId: attemptId },
    data: { stripeCheckoutSessionId: sessionId },
  });
}

export function expirePendingBusinessSignupCheckout(
  signupId: string,
  attemptId: string,
  sessionId: string,
) {
  return getPrismaClient().businessSignup.updateMany({
    where: {
      id: signupId,
      status: "PENDING",
      companyId: null,
      checkoutAttemptId: attemptId,
      stripeCheckoutSessionId: sessionId,
    },
    data: { status: "CANCELED" },
  });
}
