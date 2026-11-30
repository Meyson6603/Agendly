import { Suspense } from "react";
import { AuthPanel } from "@/components/auth-panel";
import { getSafeReturnTo } from "@/lib/auth/return-to";

async function CustomerSignupContent({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel
      mode="customer-signup"
      returnTo={getSafeReturnTo(params.returnTo) ?? undefined}
    />
  );
}

export default function CustomerSignupPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  return (
    <Suspense fallback={<main className="auth-page">Carregando cadastro...</main>}>
      <CustomerSignupContent searchParams={searchParams} />
    </Suspense>
  );
}
