import { CalendarDays } from "lucide-react";
import { CancelAppointmentForm } from "@/components/business/cancel-appointment-form";
import { retryRefundAction } from "@/app/dashboard/payment-actions";
import type { BusinessWorkspace } from "@/services/business.service";

type BusinessAppointmentsProps = {
  appointments: BusinessWorkspace["appointments"];
  timeZone: string;
};

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatAppointment(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone,
  }).format(date);
}

function appointmentStatusLabel(
  status: BusinessWorkspace["appointments"][number]["status"],
) {
  if (status === "CONFIRMED") {
    return "Confirmado";
  }
  return status === "CANCELLED" ? "Cancelado" : "Aguardando pagamento";
}

export function BusinessAppointments({
  appointments,
  timeZone,
}: BusinessAppointmentsProps) {
  return (
    <section className="company-panel business-panel">
      <div className="company-panel-heading">
        <div>
          <h2>Próximos agendamentos</h2>
          <p>Pagamentos pendentes só confirmam após aprovação do provedor.</p>
        </div>
      </div>
      {appointments.length === 0 ? (
        <div className="company-empty-state">
          <span className="empty-icon">
            <CalendarDays aria-hidden="true" size={22} />
          </span>
          <h3>Sua agenda está livre</h3>
          <p>Compartilhe o link público para receber agendamentos.</p>
        </div>
      ) : (
        <div className="business-appointments">
          {appointments.map((appointment) => (
            <article className="business-appointment" key={appointment.id}>
              <div>
                <strong>{appointment.service.name}</strong>
                <span>
                  {appointment.customer?.name ?? "Cliente removido"} ·{" "}
                  {appointment.professional.name}
                </span>
                <time dateTime={appointment.startsAt.toISOString()}>
                  {formatAppointment(appointment.startsAt, timeZone)}
                </time>
              </div>
              <div className="business-appointment-actions">
                <span
                  className={`appointment-status status-${appointment.status.toLowerCase()}`}
                >
                  {appointment.paymentStatus === "REFUND_PENDING"
                    ? "Estorno em processamento"
                    : appointment.paymentStatus === "REFUND_FAILED"
                      ? "Estorno falhou"
                      : appointmentStatusLabel(appointment.status)}
                </span>
                <strong>{money.format(appointment.priceCents / 100)}</strong>
                {appointment.status === "CONFIRMED" && (
                  <CancelAppointmentForm appointmentId={appointment.id} />
                )}
                {appointment.paymentStatus === "REFUND_FAILED" && (
                  <form action={retryRefundAction}>
                    <input name="appointmentId" type="hidden" value={appointment.id} />
                    <button className="button button-quiet" type="submit">
                      Tentar estorno novamente
                    </button>
                  </form>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
