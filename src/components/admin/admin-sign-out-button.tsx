"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export function AdminSignOutButton() {
  return (
    <button
      className="admin-sign-out"
      onClick={() => void signOut({ redirectTo: "/" })}
      type="button"
    >
      <LogOut aria-hidden="true" size={16} />
      Sair
    </button>
  );
}
