import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanel } from "@/components/auth-panel";
import { getSafeReturnTo } from "@/lib/auth/return-to";

export const metadata: Metadata = {
  title: "Entrar | Agendly",
  description: "Acesse sua área de agendamentos Agendly.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel mode="login" returnTo={getSafeReturnTo(params.returnTo) ?? undefined} />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  return (
    <Suspense fallback={<main className="auth-page">Carregando acesso...</main>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
