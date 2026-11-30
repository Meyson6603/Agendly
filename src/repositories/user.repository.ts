import { getPrismaClient } from "@/lib/prisma";
import type { RegisterInput } from "@/lib/schemas/auth";

type NewBusinessOwner = Omit<RegisterInput, "password" | "terms"> & {
  slug: string;
  passwordHash: string;
};

export function findUserForCredentials(email: string) {
  return getPrismaClient().user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      role: true,
      companyId: true,
      company: { select: { status: true } },
    },
  });
}

export function createOrFindGoogleUser(email: string, name: string, isAdmin: boolean) {
  return getPrismaClient().user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name,
      role: isAdmin ? "ADMIN" : "CUSTOMER",
      termsAcceptedAt: isAdmin ? null : new Date(),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      companyId: true,
      company: { select: { status: true } },
    },
  });
}

export function createBusinessOwner(data: NewBusinessOwner) {
  return getPrismaClient().company.create({
    data: {
      slug: data.slug,
      name: data.businessName,
      category: data.category,
      contactEmail: data.email,
      users: {
        create: {
          name: data.name,
          email: data.email,
          passwordHash: data.passwordHash,
          termsAcceptedAt: new Date(),
        },
      },
    },
    select: {
      id: true,
      users: { select: { id: true } },
    },
  });
}

export function createCustomer(data: {
  name: string;
  email: string;
  passwordHash: string;
}) {
  return getPrismaClient().user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      termsAcceptedAt: new Date(),
      role: "CUSTOMER",
    },
    select: { id: true },
  });
}
