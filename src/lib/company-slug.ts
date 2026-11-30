import { randomUUID } from "node:crypto";

export function createCompanySlug(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${normalized || "empresa"}-${randomUUID().slice(0, 8)}`.slice(0, 160);
}
