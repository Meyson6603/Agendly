"use client";

import { signIn } from "next-auth/react";
import { beginBusinessGoogleSignIn } from "@/app/cadastro/actions";

type GoogleSignInButtonProps = {
  businessOnly?: boolean;
  label?: string;
  redirectTo?: string;
};

export function GoogleSignInButton({
  businessOnly = false,
  label = "Continuar com Google",
  redirectTo = "/",
}: GoogleSignInButtonProps) {
  const button = (
    <button
      className="auth-provider-button"
      onClick={businessOnly ? undefined : () => void signIn("google", { redirectTo })}
      type={businessOnly ? "submit" : "button"}
    >
      <svg aria-hidden="true" className="google-mark" viewBox="0 0 48 48">
        <path
          d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.5 9.5 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
          fill="#4285F4"
        />
        <path
          d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z"
          fill="#34A853"
        />
        <path
          d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8l6.8-5.2Z"
          fill="#FBBC05"
        />
        <path
          d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z"
          fill="#EA4335"
        />
      </svg>
      {label}
    </button>
  );

  return businessOnly ? <form action={beginBusinessGoogleSignIn}>{button}</form> : button;
}
