import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth-panel";

export const metadata: Metadata = {
  title: "Entrar | Agendly",
  description: "Acesse sua área de agendamentos Agendly.",
};

export default function LoginPage() {
  return <AuthPanel mode="login" />;
}
