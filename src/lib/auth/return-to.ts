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
