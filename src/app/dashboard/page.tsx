import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { BusinessDashboard } from "@/components/business/business-dashboard";
import { getBusinessWorkspace } from "@/services/business.service";
import { requireBusinessAccount } from "@/services/admin-auth.service";
import { isMercadoPagoConfigured } from "@/lib/mercado-pago/config";

type BusinessDashboardPageProps = {
  searchParams: Promise<{ payments?: string }>;
};

function getPaymentConnectionMessage(status?: string): string | null {
  switch (status) {
    case "connected":
      return "Conta Mercado Pago conectada. Os pagamentos dos agendamentos serão recebidos nela.";
    case "cancelled":
      return "A conexão com o Mercado Pago foi cancelada.";
    case "account_already_linked":
      return "Esta conta Mercado Pago já está conectada a outra empresa no Agendly.";
    case "account_conflict":
      return "Esta empresa já está conectada a uma conta Mercado Pago diferente.";
    case "unconfigured":
      return "O Agendly ainda não terminou a configuração do Mercado Pago.";
    case "connection_error":
      return "Não foi possível conectar. Confira as credenciais e tente novamente.";
    default:
      return null;
  }
}

async function BusinessContent({ searchParams }: BusinessDashboardPageProps) {
  await connection();
  const [account, query] = await Promise.all([
    requireBusinessAccount(),
    searchParams,
  ]);
  const company = await getBusinessWorkspace(account.companyId);

  if (!company || company.status !== "ACTIVE") {
    notFound();
  }

  const paymentsConfigured = isMercadoPagoConfigured();
  const paymentsReady = Boolean(company.mercadoPagoUserId);

  return (
    <BusinessDashboard
      company={company}
      ownerName={account.name ?? null}
      paymentsConfigured={paymentsConfigured}
      paymentsReady={paymentsReady}
      paymentConnectionMessage={getPaymentConnectionMessage(query.payments)}
    />
  );
}

function DashboardLoading() {
  return (
    <main aria-label="Carregando painel" className="admin-page">
      <div className="admin-container admin-loading">Carregando seu espaço...</div>
    </main>
  );
}

export default function BusinessDashboardPage(props: BusinessDashboardPageProps) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <BusinessContent searchParams={props.searchParams} />
    </Suspense>
  );
}
