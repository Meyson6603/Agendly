import {
  countActiveCompanies,
  countCompanies,
  listRecentCompanies,
} from "@/repositories/company.repository";
import type { CompanyCategoryValue } from "@/lib/schemas/company";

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
    companies,
  };
}
