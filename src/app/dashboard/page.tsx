import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { BusinessDashboard } from "@/components/business/business-dashboard";
import { getBusinessWorkspace } from "@/services/business.service";
import { getConnectedAccountReadiness } from "@/services/payment.service";
import { requireBusinessAccount } from "@/services/admin-auth.service";

async function BusinessContent() {
  await connection();
  const account = await requireBusinessAccount();
  const company = await getBusinessWorkspace(account.companyId);

  if (!company || company.status !== "ACTIVE") {
    notFound();
  }

  let paymentsReady = false;
  if (company.stripeAccountId && process.env.STRIPE_SECRET_KEY) {
    const readiness = await getConnectedAccountReadiness(company.stripeAccountId);
    paymentsReady = readiness.canAcceptPayments;
  }

  return (
    <BusinessDashboard
      company={company}
      ownerName={account.name ?? null}
      paymentsReady={paymentsReady}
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

export default function BusinessDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <BusinessContent />
    </Suspense>
  );
}
