import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarCheck, Check } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/brand";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { ThemeToggle } from "@/components/theme-toggle";

type AuthPanelProps = {
  businessGoogleLoginError?: boolean;
  mode: "login" | "signup" | "customer-signup";
  returnTo?: string;
  companyName?: string;
};

export function AuthPanel({
  businessGoogleLoginError = false,
  mode,
  returnTo,
  companyName,
}: AuthPanelProps) {
  const isBusinessSignup = mode === "signup";
  const isCustomerSignup = mode === "customer-signup";
  const isSignup = isBusinessSignup || isCustomerSignup;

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
            {isBusinessSignup
              ? "COMECE POR AQUI"
              : isCustomerSignup
                ? "SUA PRÓXIMA VISITA"
                : "BEM-VINDA DE VOLTA"}
          </span>
          <h2>
            {isBusinessSignup
              ? "Seu negócio merece"
              : isCustomerSignup
                ? "Crie sua conta de cliente"
                : "Entre na sua conta"}
          </h2>
          <p className="auth-description">
            {isBusinessSignup
              ? "Escolha seu plano e configure seu espaço após a confirmação do pagamento."
              : isCustomerSignup
                ? `Crie sua conta para agendar com ${companyName ?? "este estabelecimento"}.`
                : "Acesse sua conta para cuidar dos seus agendamentos."}
          </p>
          {isBusinessSignup && businessGoogleLoginError && (
            <p aria-live="polite" className="form-message auth-login-error" role="alert">
              Não encontramos uma conta empresarial ativa para esse Google. Use o e-mail
              vinculado à assinatura ou conclua o cadastro abaixo.
            </p>
          )}
          {isBusinessSignup && (
            <div className="auth-providers">
              <GoogleSignInButton businessOnly label="Entrar com Google" />
              <p className="auth-provider-note">
                Para empresas com assinatura ativa, use o e-mail do responsável.
              </p>
              <div className="auth-divider">
                <span>ou cadastre sua empresa</span>
              </div>
            </div>
          )}
          {!isSignup && (
            <div className="auth-providers">
              <GoogleSignInButton
                label="Entrar com Google"
                redirectTo={returnTo ?? "/auth/redirect"}
              />
              <p className="auth-provider-note">
                Empresas: use o e-mail vinculado à assinatura. Clientes: use o e-mail da
                sua conta. O cadastro de cliente começa na página do estabelecimento.
              </p>
              <div className="auth-divider">
                <span>ou entre com e-mail e senha</span>
              </div>
            </div>
          )}
          <AuthForm mode={mode} returnTo={returnTo} />
          <div className="auth-note">
            <span>Um lugar para organizar sua rotina.</span>
            <ArrowUpRight aria-hidden="true" size={15} />
          </div>
        </div>
      </section>
    </main>
  );
}
