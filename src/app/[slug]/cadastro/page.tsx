import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AuthLoading } from "@/components/auth-loading";
import { AuthPanel } from "@/components/auth-panel";
import { getCompanySlugFromReturnTo, getSafeReturnTo } from "@/lib/auth/return-to";
import { getPublicBookingPage } from "@/services/appointment.service";

type CustomerSignupPageProps = PageProps<"/[slug]/cadastro">;

async function CustomerSignupContent({ params, searchParams }: CustomerSignupPageProps) {
  await connection();
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const company = await getPublicBookingPage(slug);
  if (!company) {
    notFound();
  }

  const requestedReturnTo = query.returnTo;
  const safeReturnTo = getSafeReturnTo(requestedReturnTo);
  const returnPath = safeReturnTo
    ? new URL(safeReturnTo, "https://agendly.invalid").pathname
    : null;
  const returnTo =
    safeReturnTo &&
    getCompanySlugFromReturnTo(safeReturnTo) === slug &&
    returnPath !== `/${slug}/cadastro`
      ? safeReturnTo
      : `/${slug}`;

  return (
    <AuthPanel companyName={company.name} mode="customer-signup" returnTo={returnTo} />
  );
}

export default function CustomerSignupPage(props: CustomerSignupPageProps) {
  return (
    <Suspense fallback={<AuthLoading label="Preparando seu cadastro..." />}>
      <CustomerSignupContent {...props} />
    </Suspense>
  );
}
