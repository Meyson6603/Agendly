import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoading } from "@/components/auth-loading";
import { AuthPanel } from "@/components/auth-panel";
import { registerSchema } from "@/lib/schemas/auth";

type SignupPageProps = PageProps<"/cadastro">;

export const metadata: Metadata = {
  title: "Criar conta | Agendly",
  description: "Crie seu espaço e organize os agendamentos do seu negócio.",
};

async function SignupContent({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const parsedPlan = registerSchema.shape.plan.safeParse(params.plano);

  return (
    <AuthPanel
      mode="signup"
      selectedPlan={parsedPlan.success ? parsedPlan.data : undefined}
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
