"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/cadastro/actions";
import { registerCustomerAction } from "@/app/[slug]/cadastro/actions";
import { loginAction } from "@/app/login/actions";
import { AuthField } from "@/components/auth-field";
import { BusinessPlanField } from "@/components/business-plan-field";
import { getCompanySlugFromReturnTo } from "@/lib/auth/return-to";
import { companyCategories } from "@/lib/schemas/company";
import type { AuthFormState } from "@/lib/schemas/auth";

type AuthFormProps = {
  mode: "login" | "signup" | "customer-signup";
  returnTo?: string;
};

const initialState: AuthFormState = {};

export function AuthForm({ mode, returnTo }: AuthFormProps) {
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
    <form action={formAction} className="auth-form" noValidate>
      {returnTo && <input name="returnTo" type="hidden" value={returnTo} />}
      {isSignup && (
        <>
          <AuthField
            autoComplete="name"
            error={state.fieldErrors?.name}
            id="name"
            label="Seu nome"
            placeholder="Como podemos te chamar?"
            required
          />
          {isBusinessSignup && (
            <>
              <AuthField
                autoComplete="organization"
                error={state.fieldErrors?.businessName}
                id="businessName"
                label="Nome do seu negócio"
                placeholder="Ex.: Ateliê Bela"
                required
              />
              <div className="field">
                <label htmlFor="slug">Endereço público (slug)</label>
                <input
                  aria-describedby={
                    state.fieldErrors?.slug ? "slug-hint slug-error" : "slug-hint"
                  }
                  aria-invalid={Boolean(state.fieldErrors?.slug)}
                  autoCapitalize="none"
                  autoComplete="off"
                  className={state.fieldErrors?.slug ? "input input-error" : "input"}
                  id="slug"
                  maxLength={160}
                  name="slug"
                  placeholder="meu-espaco"
                />
                <span className="field-hint" id="slug-hint">
                  Opcional. O link da empresa usará este identificador; vazio gera um
                  endereço automaticamente.
                </span>
                {state.fieldErrors?.slug && (
                  <span className="field-error" id="slug-error">
                    {state.fieldErrors.slug}
                  </span>
                )}
              </div>
              <div className="field">
                <label htmlFor="category">Tipo de negócio</label>
                <select
                  aria-describedby={
                    state.fieldErrors?.category ? "category-error" : undefined
                  }
                  aria-invalid={Boolean(state.fieldErrors?.category)}
                  className={state.fieldErrors?.category ? "input input-error" : "input"}
                  defaultValue=""
                  id="category"
                  name="category"
                  required
                >
                  <option disabled value="">
                    Selecione uma categoria
                  </option>
                  {companyCategories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
                {state.fieldErrors?.category && (
                  <span className="field-error" id="category-error">
                    {state.fieldErrors.category}
                  </span>
                )}
              </div>
              <BusinessPlanField error={state.fieldErrors?.plan} />
            </>
          )}
        </>
      )}
      <AuthField
        autoComplete="email"
        error={state.fieldErrors?.email}
        id="email"
        label="E-mail"
        placeholder="voce@exemplo.com"
        required
        type="email"
      />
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
      {isSignup && (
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
            <Link href={loginHref}>
              {isBusinessSignup ? "Entrar com Google" : "Entrar"}
            </Link>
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
