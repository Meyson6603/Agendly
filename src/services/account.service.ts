import {
  createCustomer,
  createOrFindGoogleUser,
  findUserForCredentials,
} from "@/repositories/user.repository";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { CustomerRegisterInput, LoginInput } from "@/lib/schemas/auth";

export async function authenticateAccountUser(input: LoginInput) {
  const user = await findUserForCredentials(input.email);
  if (
    !user ||
    !user.passwordHash ||
    (user.role === "BUSINESS_OWNER" && user.company?.status !== "ACTIVE") ||
    user.role === "ADMIN"
  ) {
    return null;
  }

  const passwordMatches = await verifyPassword(input.password, user.passwordHash);
  if (!passwordMatches) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    companyId: user.companyId ?? undefined,
    role: user.role,
  };
}

export async function registerCustomerAccount(input: CustomerRegisterInput) {
  const passwordHash = await hashPassword(input.password);
  return createCustomer({
    name: input.name,
    email: input.email,
    passwordHash,
  });
}

export async function getGoogleAccount(
  email: string,
  name: string | null | undefined,
  isAdmin: boolean,
) {
  const safeName = name?.trim().slice(0, 120) || email.split("@")[0] || "Cliente";
  const user = await createOrFindGoogleUser(email, safeName, isAdmin);

  if (user.role === "BUSINESS_OWNER" && user.company?.status !== "ACTIVE") {
    return null;
  }

  return user;
}
