import { Suspense } from "react";
import { connection } from "next/server";
import { CustomerDashboard } from "@/components/customer/customer-dashboard";
import { getCustomerAppointments } from "@/services/customer.service";
import { requireCustomerAccount } from "@/services/admin-auth.service";

async function CustomerContent() {
  await connection();
  const customer = await requireCustomerAccount();
  const appointments = await getCustomerAppointments(customer.id);

  return <CustomerDashboard appointments={appointments} />;
}

export default function CustomerDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-container admin-loading">
            Carregando seus agendamentos...
          </div>
        </main>
      }
    >
      <CustomerContent />
    </Suspense>
  );
}
