import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { CompanyCreateForm } from "@/components/admin/company-create-form";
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
        <h1>Adicione um novo negócio</h1>
        <p>As informações poderão ser atualizadas posteriormente.</p>
      </div>
      <CompanyCreateForm />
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
