import {
  getAnonymizationCutoff,
  getCompanyLifecycleAction,
} from "@/lib/company-retention";
import { getStripeClient } from "@/lib/stripe";
import {
  anonymizeInactiveCompanyNow as anonymizeInactiveCompanyNowInRepository,
  anonymizeCompanyIfEligible,
  findCompaniesDueForAnonymization,
  findCompanyForManualAnonymization,
  markCompanyInactive,
  markCompanySubscriptionCanceled,
} from "@/repositories/company.repository";

export type CompanyDeactivationResult =
  | { status: "not_found" }
  | { status: "anonymized" }
  | { status: "inactive"; subscriptionCancellation: "complete" | "pending" };

export type CompanyManualAnonymizationResult =
  | { status: "not_found" }
  | { status: "already_anonymized" }
  | { status: "active" }
  | { status: "subscription_pending" }
  | { status: "not_eligible" }
  | { status: "anonymized" };

export async function deactivateCompany(
  companyId: string,
): Promise<CompanyDeactivationResult> {
  const company = await markCompanyInactive(companyId, new Date());
  if (!company) {
    return { status: "not_found" };
  }
  if (company.anonymizedAt) {
    return { status: "anonymized" };
  }

  if (!company.stripeSubscriptionId || company.subscriptionStatus === "CANCELED") {
    return { status: "inactive", subscriptionCancellation: "complete" };
  }

  try {
    const stripe = getStripeClient();
    const subscription = await stripe.subscriptions.retrieve(
      company.stripeSubscriptionId,
    );
    if (subscription.status !== "canceled") {
      await stripe.subscriptions.cancel(company.stripeSubscriptionId);
    }
  } catch (error) {
    console.error("Could not cancel the company's Stripe subscription.", error);
    return { status: "inactive", subscriptionCancellation: "pending" };
  }

  await markCompanySubscriptionCanceled(companyId);
  return { status: "inactive", subscriptionCancellation: "complete" };
}

export async function manuallyAnonymizeInactiveCompany(
  companyId: string,
): Promise<CompanyManualAnonymizationResult> {
  const company = await findCompanyForManualAnonymization(companyId);
  if (!company) {
    return { status: "not_found" };
  }
  if (company.anonymizedAt) {
    return { status: "already_anonymized" };
  }
  const lifecycleAction = getCompanyLifecycleAction(company);
  if (lifecycleAction === "deactivate") {
    return { status: "active" };
  }
  if (lifecycleAction === "retryCancellation") {
    return { status: "subscription_pending" };
  }

  const anonymized = await anonymizeInactiveCompanyNowInRepository(companyId, new Date());
  return anonymized ? { status: "anonymized" } : { status: "not_eligible" };
}

export async function anonymizeExpiredCompanies(now = new Date()) {
  const cutoff = getAnonymizationCutoff(now);
  const companies = await findCompaniesDueForAnonymization(cutoff, 20);
  let processed = 0;

  for (const company of companies) {
    if (await anonymizeCompanyIfEligible(company.id, cutoff, now)) {
      processed += 1;
    }
  }

  return { considered: companies.length, processed };
}
