import { describe, expect, it } from "vitest";
import { getCompanySlugFromReturnTo, getSafeReturnTo } from "./return-to";

describe("auth return path", () => {
  it("preserves safe internal booking destinations", () => {
    expect(getSafeReturnTo("/agendar/studio-123?serviceId=svc&date=2026-12-01")).toBe(
      "/agendar/studio-123?serviceId=svc&date=2026-12-01",
    );
  });

  it("rejects external and malformed destinations", () => {
    expect(getSafeReturnTo("https://example.com")).toBeNull();
    expect(getSafeReturnTo("//example.com")).toBeNull();
    expect(getSafeReturnTo(null)).toBeNull();
  });

  it("extracts a business slug only from booking page destinations", () => {
    expect(getCompanySlugFromReturnTo("/barbearia?date=2026-12-01")).toBe("barbearia");
    expect(getCompanySlugFromReturnTo("/agendar/barbearia")).toBe("barbearia");
    expect(getCompanySlugFromReturnTo("/barbearia/cadastro")).toBe("barbearia");
    expect(getCompanySlugFromReturnTo("/admin")).toBeNull();
    expect(getCompanySlugFromReturnTo("/barbearia/other")).toBeNull();
  });
});
