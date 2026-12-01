import type { SubscriptionStatusValue } from "./business-plans";

export const COMPANY_RETENTION_MONTHS = 6;

export type CompanyLifecycleAction = "deactivate" | "retryCancellation" | "delete";

export function getCompanyLifecycleAction(company: {
  status: "ACTIVE" | "INACTIVE";
  stripeSubscriptionId: string | null;
  subscriptionStatus: SubscriptionStatusValue;
}): CompanyLifecycleAction {
  if (company.status === "ACTIVE") {
    return "deactivate";
  }
  if (company.stripeSubscriptionId && company.subscriptionStatus !== "CANCELED") {
    return "retryCancellation";
  }
  return "delete";
}

export function addCalendarMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const originalDay = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);

  const lastDayOfMonth = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(originalDay, lastDayOfMonth));

  return result;
}

export function getCompanyAnonymizationDate(deactivatedAt: Date): Date {
  return addCalendarMonths(deactivatedAt, COMPANY_RETENTION_MONTHS);
}

export function getAnonymizationCutoff(now: Date): Date {
  return addCalendarMonths(now, -COMPANY_RETENTION_MONTHS);
}
