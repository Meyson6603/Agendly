"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/cadastro/actions";
import { registerCustomerAction } from "@/app/[slug]/cadastro/actions";
import { loginAction } from "@/app/login/actions";
import { BusinessSignupFields } from "@/components/business-signup-fields";
import { AuthField } from "@/components/auth-field";
import { getCompanySlugFromReturnTo } from "@/lib/auth/return-to";
import type { BusinessPlanValue } from "@/lib/business-plans";
import type { AuthFormState } from "@/lib/schemas/auth";

type AuthFormProps = {
  mode: "login" | "signup" | "customer-signup";
  returnTo?: string;
  selectedPlan?: BusinessPlanValue;
};

const initialState: AuthFormState = {};

export function AuthForm({ mode, returnTo, selectedPlan }: AuthFormProps) {
  const isBusinessSignup = mode === "signup";
  const isCustomerSignup = mode === "customer-signup";
  const isSignup = isBusinessSignup || isCustomerSignup;
  const action = isBusinessSignup
    ? registerAction
    : isCustomerSignup
      ? registerCustomerAction
      : loginAction;
  const [state, formAction, isPending] = useActionState(action, initialState);
  const companySlug = returnTo ? getCompanySlugFromReturnTo(returnTo) : null;
  const customerSignupHref =
    companySlug && returnTo
      ? `/${companySlug}/cadastro?returnTo=${encodeURIComponent(returnTo)}`
      : null;
  const loginHref =
    isCustomerSignup && returnTo
      ? `/login?returnTo=${encodeURIComponent(returnTo)}`
      : "/login";

  return (
    <form action={formAction} className="auth-form">
      {returnTo && <input name="returnTo" type="hidden" value={returnTo} />}
      {isBusinessSignup ? (
        <BusinessSignupFields
          errors={state.fieldErrors}
          initialValues={state.values}
          key={state.revision}
          selectedPlan={selectedPlan}
        />
      ) : (
        isCustomerSignup && (
          <AuthField
            autoComplete="name"
            error={state.fieldErrors?.name}
            id="name"
            label="Seu nome"
            placeholder="Como podemos te chamar?"
            required
          />
        )
      )}
      {!isBusinessSignup && (
        <AuthField
          autoComplete="email"
          error={state.fieldErrors?.email}
          id="email"
          label="E-mail"
          placeholder="voce@exemplo.com"
          required
          type="email"
        />
      )}
      {(!isSignup || isCustomerSignup) && (
        <AuthField
          autoComplete={isSignup ? "new-password" : "current-password"}
          error={state.fieldErrors?.password}
          id="password"
          label="Senha"
          minLength={8}
          maxLength={128}
          placeholder="Pelo menos 8 caracteres"
          required
          type="password"
        />
      )}
      {isCustomerSignup && (
        <div className="terms-field">
          <input
            aria-describedby={state.fieldErrors?.terms ? "terms-error" : undefined}
            aria-invalid={Boolean(state.fieldErrors?.terms)}
            id="terms"
            name="terms"
            required
            type="checkbox"
            value="on"
          />
          <label htmlFor="terms">
            Concordo com os termos de uso e a política de privacidade.
          </label>
          {state.fieldErrors?.terms && (
            <span className="field-error" id="terms-error">
              {state.fieldErrors.terms}
            </span>
          )}
        </div>
      )}
      {!isSignup && (
        <div className="form-meta">
          <span>Sua sessão permanece ativa por até 30 dias.</span>
          <span aria-disabled="true" className="muted-link">
            Recuperação de senha em breve
          </span>
        </div>
      )}
      <button
        className="button button-primary auth-submit"
        disabled={isPending}
        type="submit"
      >
        {isPending
          ? isBusinessSignup
            ? "Preparando pagamento..."
            : isSignup
              ? "Criando conta..."
              : "Entrando..."
          : isCustomerSignup
            ? "Criar conta de cliente"
            : isBusinessSignup
              ? "Continuar para pagamento"
              : "Entrar na minha conta"}
      </button>
      {state.message && (
        <p aria-live="polite" className="form-message" role="alert">
          {state.message}
        </p>
      )}
      <p className="auth-switch">
        {isSignup ? (
          <>
            {isBusinessSignup ? "Já tem uma assinatura?" : "Já tem uma conta?"}{" "}
            <Link href={loginHref}>{isBusinessSignup ? "Acessar login" : "Entrar"}</Link>
          </>
        ) : customerSignupHref ? (
          <>
            Ainda não tem uma conta?{" "}
            <Link href={customerSignupHref}>Criar conta de cliente</Link>
          </>
        ) : (
          "Para criar uma conta de cliente, acesse o link do estabelecimento."
        )}
      </p>
      {!isSignup && (
        <p className="auth-switch">
          Tem um negócio? <Link href="/cadastro">Cadastre sua empresa</Link>
        </p>
      )}
    </form>
  );
}
