import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { AdminSignOutButton } from "@/components/admin/admin-sign-out-button";

type AdminShellProps = {
  children: ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="admin-container admin-header-content">
          <div className="admin-brand-group">
            <Brand />
            <span className="admin-label">Administração</span>
          </div>
          <AdminSignOutButton />
        </div>
      </header>
      <div className="admin-container admin-content">{children}</div>
    </main>
  );
}
