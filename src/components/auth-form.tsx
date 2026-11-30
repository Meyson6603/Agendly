"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/cadastro/actions";
import { registerCustomerAction } from "@/app/cadastro/cliente/actions";
import { loginAction } from "@/app/login/actions";
import { AuthField } from "@/components/auth-field";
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
          ? isSignup
            ? "Criando conta..."
            : "Entrando..."
          : isCustomerSignup
            ? "Criar conta de cliente"
            : isBusinessSignup
              ? "Criar meu espaço"
              : "Entrar na minha conta"}
      </button>
      {state.message && (
        <p aria-live="polite" className="form-message" role="alert">
          {state.message}
        </p>
      )}
      <p className="auth-switch">
        {isSignup ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
        <Link href={isSignup ? "/login" : "/cadastro/cliente"}>
          {isSignup ? "Entrar" : "Criar conta de cliente"}
        </Link>
      </p>
      {!isSignup && (
        <p className="auth-switch">
          Tem um negócio? <Link href="/cadastro">Cadastre sua empresa</Link>
        </p>
      )}
    </form>
  );
}
