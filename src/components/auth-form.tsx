"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthField } from "@/components/auth-field";
import { loginSchema, registerSchema } from "@/lib/schemas/auth";

type AuthFormProps = {
  mode: "login" | "signup";
};

type FieldErrors = Record<string, string>;

export function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === "signup";
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    const result = isSignup
      ? registerSchema.safeParse(values)
      : loginSchema.safeParse(values);

    if (!result.success) {
      const nextErrors = result.error.issues.reduce<FieldErrors>((fieldErrors, issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
        return fieldErrors;
      }, {});
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setMessage(
      isSignup
        ? "Dados validados. O cadastro por e-mail ainda não está disponível."
        : "Dados validados. O acesso por e-mail ainda não está disponível.",
    );
  }

  return (
    <form className="auth-form" noValidate onSubmit={handleSubmit}>
      {isSignup && (
        <>
          <AuthField
            autoComplete="name"
            error={errors.name}
            id="name"
            label="Seu nome"
            placeholder="Como podemos te chamar?"
            required
          />
          <AuthField
            autoComplete="organization"
            error={errors.businessName}
            id="businessName"
            label="Nome do seu negócio"
            placeholder="Ex.: Ateliê Bela"
            required
          />
        </>
      )}
      <AuthField
        autoComplete="email"
        error={errors.email}
        id="email"
        label="E-mail"
        placeholder="voce@exemplo.com"
        required
        type="email"
      />
      <AuthField
        autoComplete={isSignup ? "new-password" : "current-password"}
        error={errors.password}
        id="password"
        label="Senha"
        minLength={8}
        placeholder="Pelo menos 8 caracteres"
        required
        type="password"
      />
      {isSignup && (
        <div className="terms-field">
          <input id="terms" name="terms" type="checkbox" />
          <label htmlFor="terms">
            Concordo com os termos de uso e a política de privacidade.
          </label>
          {errors.terms && <span className="field-error">{errors.terms}</span>}
        </div>
      )}
      {!isSignup && (
        <div className="form-meta">
          <label className="remember-option">
            <input name="remember" type="checkbox" />
            <span>Manter conectado</span>
          </label>
          <span className="muted-link">Esqueceu a senha?</span>
        </div>
      )}
      <button className="button button-primary auth-submit" type="submit">
        {isSignup ? "Criar minha conta" : "Entrar na minha conta"}
      </button>
      <p aria-live="polite" className="form-message">
        {message}
      </p>
      <p className="auth-switch">
        {isSignup ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
        <Link href={isSignup ? "/login" : "/cadastro"}>
          {isSignup ? "Entrar" : "Criar conta"}
        </Link>
      </p>
    </form>
  );
}
