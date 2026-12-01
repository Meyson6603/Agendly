import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoading } from "@/components/auth-loading";
import { AuthPanel } from "@/components/auth-panel";

type SignupPageProps = PageProps<"/cadastro">;

export const metadata: Metadata = {
  title: "Criar conta | Agendly",
  description: "Crie seu espaço e organize os agendamentos do seu negócio.",
};

async function SignupContent({ searchParams }: SignupPageProps) {
  const params = await searchParams;

  return (
    <AuthPanel
      businessGoogleLoginError={params.error === "business-google-login"}
      mode="signup"
    />
  );
}

export default function SignupPage(props: SignupPageProps) {
  return (
    <Suspense fallback={<AuthLoading label="Preparando seu cadastro..." />}>
      <SignupContent {...props} />
    </Suspense>
  );
}
