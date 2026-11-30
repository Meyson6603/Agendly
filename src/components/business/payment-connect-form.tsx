"use client";

import { useActionState } from "react";
import { connectPaymentsAction } from "@/app/dashboard/payment-actions";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

const initialState: SchedulingFormState = {};

type PaymentConnectFormProps = {
  connected: boolean;
  ready: boolean;
};

export function PaymentConnectForm({ connected, ready }: PaymentConnectFormProps) {
  const [state, formAction, isPending] = useActionState(
    connectPaymentsAction,
    initialState,
  );

  return (
    <form action={formAction} className="payment-connect-form">
      <div>
        <strong>
          {ready
            ? "Recebimentos ativos"
            : connected
              ? "Finalize a ativação dos recebimentos"
              : "Conecte sua conta Stripe"}
        </strong>
        <p>
          Clientes poderão pagar por Pix ou cartão de crédito/débito. Os valores são
          processados diretamente na conta conectada da sua empresa.
        </p>
      </div>
      {!ready && (
        <button className="button button-primary" disabled={isPending} type="submit">
          {isPending
            ? "Abrindo configuração..."
            : connected
              ? "Continuar configuração"
              : "Configurar pagamentos"}
        </button>
      )}
      {state.message && (
        <p aria-live="polite" className="workspace-message" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
