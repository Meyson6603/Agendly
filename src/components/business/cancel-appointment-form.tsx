"use client";

import type { FormEvent } from "react";
import { cancelAppointmentAction } from "@/app/dashboard/payment-actions";

type CancelAppointmentFormProps = {
  appointmentId: string;
};

export function CancelAppointmentForm({ appointmentId }: CancelAppointmentFormProps) {
  function confirmCancellation(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Cancelar este horário e solicitar o estorno integral?")) {
      event.preventDefault();
    }
  }

  return (
    <form action={cancelAppointmentAction} onSubmit={confirmCancellation}>
      <input name="appointmentId" type="hidden" value={appointmentId} />
      <button className="button button-quiet" type="submit">
        Cancelar e reembolsar
      </button>
    </form>
  );
}
