import type { CompanyStatus, UserRole } from "@/generated/prisma/client";

export const BUSINESS_GOOGLE_LOGIN_COOKIE = "agendly-business-google-login";

type BusinessGoogleIdentity = {
  role: UserRole;
  company: { status: CompanyStatus } | null;
};

export function canUseBusinessGoogleLogin(user: BusinessGoogleIdentity | null): boolean {
  return user?.role === "BUSINESS_OWNER" && user.company?.status === "ACTIVE";
}
