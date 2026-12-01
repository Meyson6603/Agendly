"use client";

import { useState, useTransition } from "react";
import {
  deactivateCompanyAction,
  deleteInactiveCompanyAction,
} from "@/app/admin/actions";

type CompanyRetentionActionProps = {
  companyId: string;
  action: "deactivate" | "retryCancellation" | "delete";
};

export function CompanyRetentionAction({
  companyId,
  action,
}: CompanyRetentionActionProps) {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const confirmation =
      action === "retryCancellation"
        ? "Tentar cancelar a assinatura Stripe novamente? A empresa continuará inativa."
        : action === "delete"
          ? "Excluir esta empresa agora? Os dados pessoais serão anonimizados imediatamente. Agendamentos e valores serão preservados."
          : "Inativar esta empresa agora? O acesso será encerrado e a assinatura Stripe será cancelada. Se não for excluída manualmente, os dados serão anonimizados após seis meses.";
    if (!window.confirm(confirmation)) {
      return;
    }

    startTransition(async () => {
      const result =
        action === "delete"
          ? await deleteInactiveCompanyAction({ companyId })
          : await deactivateCompanyAction({ companyId });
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
        {isPending
          ? "Processando..."
          : action === "retryCancellation"
            ? "Tentar cancelar"
            : action === "delete"
              ? "Excluir"
              : "Inativar"}
      </button>
      {message ? (
        <span aria-live="polite" className="company-retention-message">
          {message}
        </span>
      ) : null}
    </div>
  );
}
