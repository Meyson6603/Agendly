"use client";

import { useActionState } from "react";
import { addProfessionalAction } from "@/app/dashboard/professional-actions";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

const initialState: SchedulingFormState = {};

export function ProfessionalCreateForm() {
  const [state, formAction, isPending] = useActionState(
    addProfessionalAction,
    initialState,
  );

  return (
    <form action={formAction} className="workspace-form workspace-form-inline">
      <label>
        Nome do profissional
        <input maxLength={120} name="name" placeholder="Ex.: Ana Souza" required />
      </label>
      {state.message && (
        <p aria-live="polite" className="workspace-message" role="status">
          {state.message}
        </p>
      )}
      <button className="button button-primary" disabled={isPending} type="submit">
        {isPending ? "Salvando..." : "Adicionar profissional"}
      </button>
    </form>
  );
}
