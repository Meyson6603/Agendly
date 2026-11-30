import { describe, expect, it } from "vitest";
import { companyFormSchema } from "./company";

describe("company form schema", () => {
  it("normalizes valid company details", () => {
    const result = companyFormSchema.safeParse({
      name: "  Ateliê Bela  ",
      category: "NAIL_STUDIO",
      contactEmail: "  CONTATO@EXAMPLE.COM ",
      phone: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        name: "Ateliê Bela",
        category: "NAIL_STUDIO",
        contactEmail: "contato@example.com",
        phone: null,
      });
    }
  });

  it("rejects invalid email addresses and unknown categories", () => {
    const result = companyFormSchema.safeParse({
      name: "Empresa",
      category: "UNKNOWN",
      contactEmail: "inválido",
      phone: "",
    });

    expect(result.success).toBe(false);
  });
});
