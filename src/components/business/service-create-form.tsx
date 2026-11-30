"use client";

import { useActionState } from "react";
import { addServiceAction } from "@/app/dashboard/service-actions";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

const initialState: SchedulingFormState = {};

export function ServiceCreateForm() {
  const [state, formAction, isPending] = useActionState(addServiceAction, initialState);

  return (
    <form action={formAction} className="workspace-form">
      <label>
        Nome do serviço
        <input maxLength={120} name="name" placeholder="Ex.: Corte feminino" required />
      </label>
      <label>
        Descrição <span>(opcional)</span>
        <textarea maxLength={500} name="description" rows={2} />
      </label>
      <div className="workspace-form-row">
        <label>
          Duração (min)
          <input
            max={480}
            min={15}
            name="durationMinutes"
            required
            step={15}
            type="number"
          />
        </label>
        <label>
          Preço (R$)
          <input inputMode="decimal" name="price" placeholder="50,00" required />
        </label>
      </div>
      {state.message && (
        <p aria-live="polite" className="workspace-message" role="status">
          {state.message}
        </p>
      )}
      <button className="button button-primary" disabled={isPending} type="submit">
        {isPending ? "Salvando..." : "Adicionar serviço"}
      </button>
    </form>
  );
}
