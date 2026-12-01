import {
  countActiveCompanies,
  countCompanies,
  listRecentCompanies,
} from "@/repositories/company.repository";
import type { CompanyCategoryValue } from "@/lib/schemas/company";
import type { SubscriptionStatusValue } from "@/lib/business-plans";
import { getCompanyAnonymizationDate } from "@/lib/company-retention";

export type CompanyDashboardData = {
  total: number;
  active: number;
  inactive: number;
  companies: Array<{
    id: string;
    slug: string;
    name: string;
    category: CompanyCategoryValue;
    contactEmail: string;
    phone: string | null;
    status: "ACTIVE" | "INACTIVE";
    subscriptionStatus: SubscriptionStatusValue;
    stripeSubscriptionId: string | null;
    deactivatedAt: Date | null;
    anonymizeOn: Date | null;
    createdAt: Date;
  }>;
};

export async function getCompanyDashboard(): Promise<CompanyDashboardData> {
  const [total, active, companies] = await Promise.all([
    countCompanies(),
    countActiveCompanies(),
    listRecentCompanies(),
  ]);

  return {
    total,
    active,
    inactive: total - active,
    companies: companies.map((company) => ({
      ...company,
      anonymizeOn: company.deactivatedAt
        ? getCompanyAnonymizationDate(company.deactivatedAt)
        : null,
    })),
  };
}
