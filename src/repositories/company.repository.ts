import { getPrismaClient } from "@/lib/prisma";
import type { CompanyFormInput } from "@/lib/schemas/company";

export function countCompanies() {
  return getPrismaClient().company.count();
}

export function countActiveCompanies() {
  return getPrismaClient().company.count({ where: { status: "ACTIVE" } });
}

export function listRecentCompanies() {
  return getPrismaClient().company.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      name: true,
      category: true,
      contactEmail: true,
      phone: true,
      status: true,
      createdAt: true,
    },
  });
}

export function insertCompany(data: CompanyFormInput & { slug: string }) {
  return getPrismaClient().company.create({ data });
}
