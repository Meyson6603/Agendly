"use client";

import { useActionState } from "react";
import { saveWorkingHoursAction } from "@/app/dashboard/professional-actions";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

const days = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
const initialState: SchedulingFormState = {};

type WorkingHour = {
  dayOfWeek: number;
  openMinute: number;
  closeMinute: number;
};

type WorkingHoursFormProps = {
  professionalId: string;
  hours: WorkingHour[];
};

function formatTime(minutes: number): string {
  const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour}:${minute}`;
}

export function WorkingHoursForm({ professionalId, hours }: WorkingHoursFormProps) {
  const [state, formAction, isPending] = useActionState(
    saveWorkingHoursAction,
    initialState,
  );

  return (
    <details className="workspace-hours">
      <summary>Configurar horários</summary>
      {hours.length > 0 ? (
        <ul className="workspace-hours-list">
          {hours.map((hour) => (
            <li key={hour.dayOfWeek}>
              {days[hour.dayOfWeek]}: {formatTime(hour.openMinute)}–
              {formatTime(hour.closeMinute)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="workspace-muted">Nenhum horário definido.</p>
      )}
      <form action={formAction} className="workspace-form">
        <input name="professionalId" type="hidden" value={professionalId} />
        <label>
          Dia da semana
          <select defaultValue="1" name="dayOfWeek" required>
            {days.map((day, index) => (
              <option key={day} value={index}>
                {day}
              </option>
            ))}
          </select>
        </label>
        <div className="workspace-form-row">
          <label>
            Abre
            <input defaultValue="09:00" name="openTime" required type="time" />
          </label>
          <label>
            Fecha
            <input defaultValue="17:00" name="closeTime" required type="time" />
          </label>
        </div>
        <label className="workspace-checkbox">
          <input name="isClosed" type="checkbox" />
          Fechado neste dia
        </label>
        {state.message && (
          <p aria-live="polite" className="workspace-message" role="status">
            {state.message}
          </p>
        )}
        <button className="button button-quiet" disabled={isPending} type="submit">
          {isPending ? "Salvando..." : "Salvar horário"}
        </button>
      </form>
    </details>
  );
}
