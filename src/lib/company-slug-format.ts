const reservedCompanySlugs = new Set([
  "admin",
  "agendar",
  "api",
  "auth",
  "cadastro",
  "cliente",
  "dashboard",
  "login",
]);

export const companySlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function hasValidCompanySlugFormat(value: string): boolean {
  return companySlugPattern.test(value);
}

export function isValidCompanySlug(value: string): boolean {
  return hasValidCompanySlugFormat(value) && !reservedCompanySlugs.has(value);
}
