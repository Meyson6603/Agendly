import { Suspense } from "react";
import { connection } from "next/server";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AdminShell } from "@/components/admin/admin-shell";
import { DatabaseSetupNotice } from "@/components/admin/database-setup-notice";
import { getCompanyDashboard } from "@/services/company.service";
import { requireAdmin } from "@/services/admin-auth.service";

async function AdminContent() {
  await connection();
  await requireAdmin();

  if (!process.env.DATABASE_URL) {
    return (
      <AdminShell>
        <DatabaseSetupNotice />
      </AdminShell>
    );
  }

  const data = await getCompanyDashboard();
  return (
    <AdminShell>
      <AdminDashboard data={data} />
    </AdminShell>
  );
}

function DashboardLoading() {
  return (
    <main aria-label="Carregando painel" className="admin-page">
      <div className="admin-container admin-loading">Carregando painel...</div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AdminContent />
    </Suspense>
  );
}
