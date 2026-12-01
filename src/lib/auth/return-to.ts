import { isValidCompanySlug } from "../company-slug-format";

const LOCAL_ORIGIN = "https://agendly.invalid";

export function getSafeReturnTo(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return null;
  }

  let destination: URL;
  try {
    destination = new URL(value, LOCAL_ORIGIN);
  } catch {
    return null;
  }
  if (destination.origin !== LOCAL_ORIGIN) {
    return null;
  }

  return `${destination.pathname}${destination.search}${destination.hash}`;
}

export function getCompanySlugFromReturnTo(value: unknown): string | null {
  const safeReturnTo = getSafeReturnTo(value);
  if (!safeReturnTo) {
    return null;
  }

  const pathname = new URL(safeReturnTo, LOCAL_ORIGIN).pathname;
  const segments = pathname.split("/").filter(Boolean);
  const slug =
    segments.length === 1
      ? segments[0]
      : segments.length === 2 && segments[0] === "agendar"
        ? segments[1]
        : segments.length === 2 && segments[1] === "cadastro"
          ? segments[0]
          : null;

  if (!slug || !isValidCompanySlug(slug)) {
    return null;
  }

  return slug;
}
