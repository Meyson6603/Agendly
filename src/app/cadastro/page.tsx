import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth-panel";

export const metadata: Metadata = {
  title: "Criar conta | Agendly",
  description: "Crie seu espaço e organize os agendamentos do seu negócio.",
};

export default function SignupPage() {
  return <AuthPanel mode="signup" />;
}
