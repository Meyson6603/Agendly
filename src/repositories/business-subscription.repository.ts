import { getPrismaClient } from "@/lib/prisma";
import type { SubscriptionStatusValue } from "@/lib/business-plans";

export function updateBusinessSubscription(input: {
  signupId: string;
  attemptId: string;
  subscriptionId: string;
  customerId: string;
  status: SubscriptionStatusValue;
  checkoutSessionId?: string;
}) {
  return getPrismaClient().$transaction(
    async (transaction) => {
      const signup = await transaction.businessSignup.findUnique({
        where: { id: input.signupId },
        select: {
          id: true,
          ownerUserId: true,
          companyId: true,
          companyName: true,
          slug: true,
          category: true,
          plan: true,
          stripeCheckoutSessionId: true,
          checkoutAttemptId: true,
          ownerUser: { select: { email: true } },
        },
      });

      if (
        !signup ||
        signup.checkoutAttemptId !== input.attemptId ||
        (input.checkoutSessionId &&
          signup.stripeCheckoutSessionId !== input.checkoutSessionId)
      ) {
        return false;
      }

      const isPaid = input.status === "ACTIVE" || input.status === "TRIALING";
      let companyId = signup.companyId;

      if (isPaid && !companyId) {
        const company = await transaction.company.create({
          data: {
            slug: signup.slug,
            name: signup.companyName,
            category: signup.category,
            contactEmail: signup.ownerUser.email,
            businessPlan: signup.plan,
            subscriptionStatus: input.status,
            stripeCustomerId: input.customerId,
            stripeSubscriptionId: input.subscriptionId,
          },
          select: { id: true },
        });
        companyId = company.id;
        await transaction.user.update({
          where: { id: signup.ownerUserId },
          data: { companyId },
        });
      } else if (companyId) {
        await transaction.company.update({
          where: { id: companyId },
          data: {
            businessPlan: signup.plan,
            subscriptionStatus: input.status,
            stripeCustomerId: input.customerId,
            stripeSubscriptionId: input.subscriptionId,
          },
        });
      }

      await transaction.businessSignup.update({
        where: { id: signup.id },
        data: {
          companyId,
          stripeSubscriptionId: input.subscriptionId,
          stripeCustomerId: input.customerId,
          status: isPaid || companyId ? "PROVISIONED" : "CANCELED",
        },
      });
      return true;
    },
    { isolationLevel: "Serializable" },
  );
}

export function findCompanySubscription(companyId: string) {
  return getPrismaClient().company.findUnique({
    where: { id: companyId },
    select: {
      stripeCustomerId: true,
      stripeSubscriptionId: true,
      subscriptionStatus: true,
      businessPlan: true,
    },
  });
}
