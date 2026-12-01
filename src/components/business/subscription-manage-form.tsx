"use client";

import { useActionState } from "react";
import { manageBusinessSubscriptionAction } from "@/app/dashboard/billing-actions";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

const initialState: SchedulingFormState = {};

export function SubscriptionManageForm() {
  const [state, formAction, isPending] = useActionState(
    manageBusinessSubscriptionAction,
    initialState,
  );

  return (
    <form action={formAction}>
      <button className="button button-outline" disabled={isPending} type="submit">
        {isPending ? "Abrindo cobrança..." : "Gerenciar assinatura"}
      </button>
      {state.message && (
        <p aria-live="polite" className="form-message" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
