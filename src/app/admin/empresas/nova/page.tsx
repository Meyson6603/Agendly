import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft, CreditCard } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { DatabaseSetupNotice } from "@/components/admin/database-setup-notice";
import { requireAdmin } from "@/services/admin-auth.service";

async function NewCompanyContent() {
  await connection();
  await requireAdmin();

  if (!process.env.DATABASE_URL) {
    return (
      <AdminShell>
        <DatabaseSetupNotice />
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="admin-page-heading">
        <Link className="admin-back-link" href="/admin">
          <ArrowLeft size={16} /> Voltar ao painel
        </Link>
        <span className="eyebrow">Cadastro de empresa</span>
        <h1>Empresas via assinatura</h1>
        <p>O espaço da empresa é provisionado após a confirmação do pagamento.</p>
      </div>
      <section className="company-panel">
        <div className="company-panel-heading">
          <span className="admin-stat-icon">
            <CreditCard size={20} />
          </span>
          <div>
            <h2>Inicie uma assinatura</h2>
            <p>
              Cada empresa escolhe um plano e configura seu acesso com a conta Google
              vinculada ao e-mail usado no checkout.
            </p>
          </div>
        </div>
        <Link className="button button-primary" href="/cadastro">
          Ir para o cadastro de empresa
        </Link>
      </section>
    </AdminShell>
  );
}

function NewCompanyLoading() {
  return (
    <main aria-label="Carregando cadastro" className="admin-page">
      <div className="admin-container admin-loading">Carregando cadastro...</div>
    </main>
  );
}

export default function NewCompanyPage() {
  return (
    <Suspense fallback={<NewCompanyLoading />}>
      <NewCompanyContent />
    </Suspense>
  );
}
