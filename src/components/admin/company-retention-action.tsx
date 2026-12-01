"use client";

import { useState, useTransition } from "react";
import { deactivateCompanyAction } from "@/app/admin/actions";

type CompanyRetentionActionProps = {
  companyId: string;
  isRetry: boolean;
};

export function CompanyRetentionAction({
  companyId,
  isRetry,
}: CompanyRetentionActionProps) {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const confirmation = isRetry
      ? "Tentar cancelar a assinatura Stripe novamente? A empresa continuará inativa."
      : "Inativar esta empresa agora? O acesso será encerrado e os dados serão anonimizados após seis meses. Agendamentos e valores serão preservados.";
    if (!window.confirm(confirmation)) {
      return;
    }

    startTransition(async () => {
      const result = await deactivateCompanyAction({ companyId });
      setMessage(result.message);
    });
  }

  return (
    <div className="company-retention-action-wrap">
      <button
        className="company-retention-action"
        disabled={isPending}
        onClick={handleClick}
        type="button"
      >
        {isPending ? "Processando..." : isRetry ? "Tentar cancelar" : "Inativar"}
      </button>
      {message ? (
        <span aria-live="polite" className="company-retention-message">
          {message}
        </span>
      ) : null}
    </div>
  );
}
