import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  CircleCheck,
  CirclePause,
  Plus,
} from "lucide-react";
import { companyCategoryLabels, companyStatuses } from "@/lib/schemas/company";
import type { CompanyDashboardData } from "@/services/company.service";
import { CompanyRetentionAction } from "./company-retention-action";

type AdminDashboardProps = {
  data: CompanyDashboardData;
};

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium",
  timeZone: "America/Sao_Paulo",
});

export function AdminDashboard({ data }: AdminDashboardProps) {
  return (
    <>
      <section className="admin-welcome">
        <div>
          <span className="eyebrow">Visão geral</span>
          <h1>Empresas do Agendly</h1>
          <p>Acompanhe os negócios cadastrados na plataforma.</p>
        </div>
        <Link className="button button-primary" href="/admin/empresas/nova">
          <Plus aria-hidden="true" size={17} />
          Cadastrar empresa
        </Link>
      </section>

      <section aria-label="Resumo das empresas" className="admin-stat-grid">
        <article className="admin-stat-card">
          <span className="admin-stat-icon">
            <Building2 size={19} />
          </span>
          <span className="admin-stat-label">Total de empresas</span>
          <strong>{data.total}</strong>
          <small>Negócios cadastrados</small>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon stat-active">
            <CircleCheck size={19} />
          </span>
          <span className="admin-stat-label">Ativas</span>
          <strong>{data.active}</strong>
          <small>Com acesso habilitado</small>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon stat-inactive">
            <CirclePause size={19} />
          </span>
          <span className="admin-stat-label">Inativas</span>
          <strong>{data.inactive}</strong>
          <small>Sem acesso no momento</small>
        </article>
      </section>

      <section className="company-panel">
        <div className="company-panel-heading">
          <div>
            <h2>Empresas cadastradas</h2>
            <p>
              {data.total > data.companies.length
                ? `Exibindo ${data.companies.length} mais recentes de ${data.total}.`
                : `${data.total} ${data.total === 1 ? "empresa cadastrada" : "empresas cadastradas"}.`}
            </p>
          </div>
          <Link className="text-action" href="/admin/empresas/nova">
            Nova empresa <ArrowUpRight size={15} />
          </Link>
        </div>

        {data.companies.length === 0 ? (
          <div className="company-empty-state">
            <span className="empty-icon">
              <Building2 size={22} />
            </span>
            <h3>Nenhuma empresa cadastrada ainda</h3>
            <p>Cadastre o primeiro negócio para começar a acompanhar sua plataforma.</p>
            <Link className="button button-primary" href="/admin/empresas/nova">
              <Plus size={16} /> Cadastrar primeira empresa
            </Link>
          </div>
        ) : (
          <div className="company-table-scroll">
            <table className="company-table">
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>Página pública</th>
                  <th>Categoria</th>
                  <th>Status</th>
                  <th>Cadastro</th>
                  <th>Retenção</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {data.companies.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <strong>{company.name}</strong>
                      <span>{company.contactEmail}</span>
                    </td>
                    <td>
                      {company.status === "ACTIVE" ? (
                        <Link
                          className="text-action"
                          href={`/${company.slug}`}
                          rel="noreferrer"
                          target="_blank"
                        >
                          /{company.slug} <ArrowUpRight size={14} />
                        </Link>
                      ) : (
                        <span className="company-date">Indisponível</span>
                      )}
                    </td>
                    <td>{companyCategoryLabels[company.category]}</td>
                    <td>
                      <span
                        className={`company-status status-${company.status.toLowerCase()}`}
                      >
                        <span />
                        {companyStatuses[company.status]}
                      </span>
                    </td>
                    <td>
                      <span className="company-date">
                        <CalendarDays size={14} />
                        {dateFormatter.format(company.createdAt)}
                      </span>
                    </td>
                    <td>
                      {company.anonymizeOn ? (
                        <span className="company-date">
                          Anonimiza em {dateFormatter.format(company.anonymizeOn)}
                        </span>
                      ) : (
                        <span className="company-date">Sem prazo definido</span>
                      )}
                    </td>
                    <td>
                      {company.status === "ACTIVE" ||
                      (company.stripeSubscriptionId &&
                        company.subscriptionStatus !== "CANCELED") ? (
                        <CompanyRetentionAction
                          companyId={company.id}
                          isRetry={company.status === "INACTIVE"}
                        />
                      ) : (
                        <span className="company-date">Sem ações pendentes</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
