import { auth } from "@/auth";
import { resolvePostLoginDestination } from "@/lib/auth/redirect";
import { notFound, redirect } from "next/navigation";

function getConfiguredAdminEmail(): string {
  const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!configuredAdminEmail) {
    throw new Error("Configure ADMIN_EMAIL before opening the admin dashboard.");
  }

  return configuredAdminEmail;
}

async function getSignedInIdentity() {
  const session = await auth();
  const user = session?.user;
  const signedInEmail = user?.email?.trim().toLowerCase();

  if (!user || !signedInEmail) {
    redirect("/login");
  }

  return {
    email: signedInEmail,
    companyId: user.companyId ?? null,
    id: user.id,
    name: user.name,
    role: user.role,
  };
}

export async function getPostLoginDestination(): Promise<
  "/admin" | "/dashboard" | "/cliente"
> {
  const configuredAdminEmail = getConfiguredAdminEmail();
  const identity = await getSignedInIdentity();
  return resolvePostLoginDestination(
    identity.email,
    configuredAdminEmail,
    identity.companyId,
  );
}

export async function requireAdmin(): Promise<void> {
  const configuredAdminEmail = getConfiguredAdminEmail();
  const identity = await getSignedInIdentity();

  if (identity.email !== configuredAdminEmail) {
    notFound();
  }
}

export async function requireBusinessAccount() {
  const configuredAdminEmail = getConfiguredAdminEmail();
  const identity = await getSignedInIdentity();

  if (identity.email === configuredAdminEmail) {
    redirect("/admin");
  }
  const companyId = identity.companyId;
  if (identity.role !== "BUSINESS_OWNER" || !companyId) {
    redirect("/cliente");
  }

  return {
    ...identity,
    companyId,
  };
}

export async function requireCustomerAccount() {
  const identity = await getSignedInIdentity();

  if (identity.email === getConfiguredAdminEmail()) {
    redirect("/admin");
  }
  if (identity.role !== "CUSTOMER") {
    redirect(identity.companyId ? "/dashboard" : "/login");
  }

  return identity;
}
