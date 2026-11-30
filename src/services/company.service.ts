import {
  countActiveCompanies,
  countCompanies,
  insertCompany,
  listRecentCompanies,
} from "@/repositories/company.repository";
import type { CompanyCategoryValue, CompanyFormInput } from "@/lib/schemas/company";
import { createCompanySlug } from "@/lib/company-slug";

export type CompanyDashboardData = {
  total: number;
  active: number;
  inactive: number;
  companies: Array<{
    id: string;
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

export function registerCompany(input: CompanyFormInput) {
  return insertCompany({
    ...input,
    slug: createCompanySlug(input.name),
    name: input.name.trim(),
    contactEmail: input.contactEmail.trim().toLowerCase(),
  });
}
