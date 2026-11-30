"use client";

import { useActionState } from "react";
import { createAppointmentAction } from "@/app/agendar/actions";
import type { AvailableSlot } from "@/lib/booking/availability";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

const initialState: SchedulingFormState = {};

type AppointmentBookingFormProps = {
  slug: string;
  serviceId: string;
  professionalId: string;
  date: string;
  slots: AvailableSlot[];
};

export function AppointmentBookingForm({
  slug,
  serviceId,
  professionalId,
  date,
  slots,
}: AppointmentBookingFormProps) {
  const [state, formAction, isPending] = useActionState(
    createAppointmentAction,
    initialState,
  );

  return (
    <form action={formAction} className="booking-slot-form">
      <input name="slug" type="hidden" value={slug} />
      <input name="serviceId" type="hidden" value={serviceId} />
      <input name="professionalId" type="hidden" value={professionalId} />
      <input name="date" type="hidden" value={date} />
      <fieldset>
        <legend>Horários disponíveis</legend>
        {slots.length === 0 ? (
          <p className="booking-empty">
            Não há horários livres nesta data. Escolha outro dia.
          </p>
        ) : (
          <div className="booking-slots">
            {slots.map((slot) => (
              <label className="booking-slot" key={slot.startsAt}>
                <input name="startsAt" required type="radio" value={slot.startsAt} />
                <span>{slot.label}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      {state.message && (
        <p aria-live="polite" className="workspace-message" role="alert">
          {state.message}
        </p>
      )}
      <button
        className="button button-primary"
        disabled={isPending || slots.length === 0}
        type="submit"
      >
        {isPending ? "Abrindo pagamento..." : "Continuar para pagamento"}
      </button>
      <p className="booking-payment-note">
        O horário só será confirmado após a aprovação do Pix ou cartão.
      </p>
    </form>
  );
}
