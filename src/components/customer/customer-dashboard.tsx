import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { AdminSignOutButton } from "@/components/admin/admin-sign-out-button";
import { Brand } from "@/components/brand";
import type { getCustomerAppointments } from "@/services/customer.service";

type CustomerAppointments = Awaited<ReturnType<typeof getCustomerAppointments>>;

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function getStatusLabel(status: CustomerAppointments[number]["status"]) {
  switch (status) {
    case "PENDING_PAYMENT":
      return "Aguardando pagamento";
    case "CONFIRMED":
      return "Confirmado";
    case "CANCELLED":
      return "Cancelado";
  }
}

export function CustomerDashboard({
  appointments,
}: {
  appointments: CustomerAppointments;
}) {
  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="admin-container admin-header-content">
          <div className="admin-brand-group">
            <Brand />
            <span className="admin-label">Minha conta</span>
          </div>
          <AdminSignOutButton />
        </div>
      </header>
      <div className="admin-container admin-content">
        <section className="admin-welcome">
          <div>
            <span className="eyebrow">Seus horários</span>
            <h1>Meus agendamentos</h1>
            <p>Acompanhe seus próximos atendimentos em um só lugar.</p>
          </div>
        </section>
        {appointments.length === 0 ? (
          <section className="company-panel company-empty-state">
            <span className="empty-icon">
              <CalendarDays aria-hidden="true" size={22} />
            </span>
            <h2>Você ainda não tem agendamentos</h2>
            <p>Peça o link de agendamento ao seu estabelecimento favorito.</p>
          </section>
        ) : (
          <section aria-label="Lista de agendamentos" className="customer-bookings">
            {appointments.map((appointment) => (
              <article className="customer-booking-card" key={appointment.id}>
                <div>
                  <span
                    className={`appointment-status status-${appointment.status.toLowerCase()}`}
                  >
                    {appointment.paymentStatus === "REFUND_PENDING"
                      ? "Estorno em processamento"
                      : appointment.paymentStatus === "REFUND_FAILED"
                        ? "Estorno pendente de revisão"
                        : getStatusLabel(appointment.status)}
                  </span>
                  <h2>{appointment.company.name}</h2>
                  <p>
                    {appointment.service.name} com {appointment.professional.name}
                  </p>
                  <time dateTime={appointment.startsAt.toISOString()}>
                    {new Intl.DateTimeFormat("pt-BR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: appointment.company.timeZone,
                    }).format(appointment.startsAt)}
                  </time>
                </div>
                <div className="customer-booking-actions">
                  <strong>{money.format(appointment.priceCents / 100)}</strong>
                  {appointment.status === "PENDING_PAYMENT" && (
                    <Link
                      className="button button-primary"
                      href={`/cliente/pagamento/${appointment.id}`}
                    >
                      Retomar pagamento
                    </Link>
                  )}
                  {appointment.company.slug && (
                    <Link
                      className="text-action"
                      href={`/agendar/${appointment.company.slug}`}
                    >
                      Agendar novamente
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
