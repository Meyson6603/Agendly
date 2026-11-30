export function resolvePostLoginDestination(
  signedInEmail: string,
  configuredAdminEmail: string,
  companyId: string | null,
): "/admin" | "/dashboard" | "/cliente" {
  if (signedInEmail.trim().toLowerCase() === configuredAdminEmail.trim().toLowerCase()) {
    return "/admin";
  }

  return companyId ? "/dashboard" : "/cliente";
}
