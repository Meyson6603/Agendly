import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarCheck, Check } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/brand";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { ThemeToggle } from "@/components/theme-toggle";

type AuthPanelProps = {
  mode: "login" | "signup";
};

export function AuthPanel({ mode }: AuthPanelProps) {
  const isSignup = mode === "signup";

  return (
    <main className="auth-page">
      <section aria-label="Agendly" className="auth-visual">
        <div className="auth-visual-top">
          <Brand />
          <ThemeToggle />
        </div>
        <div className="auth-visual-copy">
          <span className="eyebrow">
            <CalendarCheck size={14} /> Feito para quem cuida
          </span>
          <h1>
            Mais tempo para
            <br />
            <span>o que você faz</span>
            <br />
            de melhor.
          </h1>
          <p>Uma rotina mais leve começa com uma agenda que trabalha por você.</p>
          <div className="auth-benefits">
            <span>
              <Check size={15} /> Organize seus horários
            </span>
            <span>
              <Check size={15} /> Cuide melhor dos seus clientes
            </span>
          </div>
        </div>
        <div className="auth-visual-bottom">
          <span>Simples para você. Especial para seus clientes.</span>
          <span>© 2026 Agendly</span>
        </div>
      </section>
      <section className="auth-content">
        <div className="auth-mobile-header">
          <Brand />
          <ThemeToggle />
        </div>
        <div className="auth-card">
          <Link className="back-home" href="/">
            <ArrowLeft size={15} /> Voltar para o início
          </Link>
          <span className="auth-kicker">
            {isSignup ? "COMECE POR AQUI" : "BEM-VINDA DE VOLTA"}
          </span>
          <h2>{isSignup ? "Seu negócio merece" : "Entre na sua conta"}</h2>
          <p className="auth-description">
            {isSignup
              ? "Crie seu espaço e deixe os agendamentos mais simples."
              : "Acesse seu espaço e continue de onde parou."}
          </p>
          <div className="auth-providers">
            <GoogleSignInButton />
            <div className="auth-divider">
              <span>ou continue com e-mail</span>
            </div>
          </div>
          <AuthForm mode={mode} />
          <div className="auth-note">
            <span>Um lugar para organizar sua rotina.</span>
            <ArrowUpRight aria-hidden="true" size={15} />
          </div>
        </div>
      </section>
    </main>
  );
}
