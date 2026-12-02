import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock3, CreditCard, UserRound } from "lucide-react";
import { AdminSignOutButton } from "@/components/admin/admin-sign-out-button";
import { BusinessAppointments } from "@/components/business/business-appointments";
import { PaymentConnectForm } from "@/components/business/payment-connect-form";
import { ProfessionalCreateForm } from "@/components/business/professional-create-form";
import { ServiceCreateForm } from "@/components/business/service-create-form";
import { SubscriptionManageForm } from "@/components/business/subscription-manage-form";
import { WorkingHoursForm } from "@/components/business/working-hours-form";
import { Brand } from "@/components/brand";
import { toggleProfessionalAction } from "@/app/dashboard/professional-actions";
import { toggleServiceAction } from "@/app/dashboard/service-actions";
import { businessPlans, subscriptionStatusLabels } from "@/lib/business-plans";
import type { BusinessWorkspace } from "@/services/business.service";

type BusinessDashboardProps = {
  company: BusinessWorkspace;
  ownerName: string | null;
  paymentsConfigured: boolean;
  paymentsReady: boolean;
  paymentConnectionMessage: string | null;
};

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const planPrice = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function BusinessDashboard({
  company,
  ownerName,
  paymentsConfigured,
  paymentsReady,
  paymentConnectionMessage,
}: BusinessDashboardProps) {
  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="admin-container admin-header-content">
          <div className="admin-brand-group">
            <Brand />
            <span className="admin-label">Meu espaço</span>
          </div>
          <AdminSignOutButton />
        </div>
      </header>

      <div className="admin-container admin-content business-content">
        <section className="admin-welcome business-welcome">
          <div>
            <span className="eyebrow">Área da empresa</span>
            <h1>{company.name}</h1>
            <p>{ownerName ? `Olá, ${ownerName}. ` : ""}Organize sua agenda.</p>
          </div>
          {company.slug && (
            <Link
              className="button button-outline"
              href={`/${company.slug}`}
              rel="noreferrer"
              target="_blank"
            >
              Ver página de agendamento <ArrowUpRight size={16} />
            </Link>
          )}
        </section>

        <section aria-label="Resumo" className="business-stat-grid">
          <article className="business-stat">
            <CalendarDays aria-hidden="true" size={18} />
            <span>Próximos atendimentos</span>
            <strong>{company.appointments.length}</strong>
          </article>
          <article className="business-stat">
            <Clock3 aria-hidden="true" size={18} />
            <span>Serviços ativos</span>
            <strong>
              {company.services.filter((service) => service.isActive).length}
            </strong>
          </article>
          <article className="business-stat">
            <UserRound aria-hidden="true" size={18} />
            <span>Profissionais ativos</span>
            <strong>
              {
                company.professionals.filter((professional) => professional.isActive)
                  .length
              }
            </strong>
          </article>
        </section>

        <section className="company-panel business-panel">
          <div className="company-panel-heading">
            <div>
              <h2>Assinatura</h2>
              <p>
                Plano {businessPlans[company.businessPlan].name} ·{" "}
                {businessPlans[company.businessPlan].summary} ·{" "}
                {planPrice.format(businessPlans[company.businessPlan].priceCents / 100)}
                /mês · {subscriptionStatusLabels[company.subscriptionStatus]}
              </p>
            </div>
          </div>
          <SubscriptionManageForm />
        </section>

        <section className="company-panel business-panel">
          <div className="company-panel-heading">
            <div>
              <h2>
                <CreditCard aria-hidden="true" size={18} /> Recebimentos
              </h2>
              <p>Conecte a conta Mercado Pago da empresa para receber os pagamentos.</p>
            </div>
          </div>
          <PaymentConnectForm
            connected={Boolean(company.mercadoPagoUserId)}
            message={paymentConnectionMessage}
            paymentsConfigured={paymentsConfigured}
            ready={paymentsReady}
          />
        </section>

        <div className="business-management-grid">
          <section className="company-panel business-panel">
            <div className="company-panel-heading">
              <div>
                <h2>Serviços</h2>
                <p>Defina o que seus clientes podem agendar e o valor.</p>
              </div>
            </div>
            <ServiceCreateForm />
            <div className="business-item-list">
              {company.services.map((service) => (
                <article className="business-item" key={service.id}>
                  <div>
                    <strong>{service.name}</strong>
                    <span>
                      {service.durationMinutes} min ·{" "}
                      {money.format(service.priceCents / 100)}
                    </span>
                    {!service.isActive && <small>Inativo</small>}
                  </div>
                  <form action={toggleServiceAction}>
                    <input name="serviceId" type="hidden" value={service.id} />
                    <input
                      name="active"
                      type="hidden"
                      value={String(!service.isActive)}
                    />
                    <button className="button button-quiet" type="submit">
                      {service.isActive ? "Desativar" : "Ativar"}
                    </button>
                  </form>
                </article>
              ))}
              {company.services.length === 0 && (
                <p className="workspace-muted">Cadastre seu primeiro serviço.</p>
              )}
            </div>
          </section>

          <section className="company-panel business-panel">
            <div className="company-panel-heading">
              <div>
                <h2>Profissionais e horários</h2>
                <p>Configure a disponibilidade de cada profissional.</p>
              </div>
            </div>
            <ProfessionalCreateForm />
            <div className="business-item-list">
              {company.professionals.map((professional) => (
                <article className="business-professional" key={professional.id}>
                  <div className="business-item">
                    <div>
                      <strong>{professional.name}</strong>
                      {!professional.isActive && <small>Inativo</small>}
                    </div>
                    <form action={toggleProfessionalAction}>
                      <input
                        name="professionalId"
                        type="hidden"
                        value={professional.id}
                      />
                      <input
                        name="active"
                        type="hidden"
                        value={String(!professional.isActive)}
                      />
                      <button className="button button-quiet" type="submit">
                        {professional.isActive ? "Desativar" : "Ativar"}
                      </button>
                    </form>
                  </div>
                  {professional.isActive && (
                    <WorkingHoursForm
                      hours={professional.workingHours}
                      professionalId={professional.id}
                    />
                  )}
                </article>
              ))}
              {company.professionals.length === 0 && (
                <p className="workspace-muted">
                  Cadastre ao menos um profissional para abrir a agenda.
                </p>
              )}
            </div>
          </section>
        </div>

        <BusinessAppointments
          appointments={company.appointments}
          timeZone={company.timeZone}
        />
      </div>
    </main>
  );
}
