import { describe, expect, it } from "vitest";
import { companyFormSchema } from "./company";

describe("company form schema", () => {
  it("normalizes valid company details", () => {
    const result = companyFormSchema.safeParse({
      name: "  Ateliê Bela  ",
      slug: "  BARBEARIA  ",
      category: "NAIL_STUDIO",
      contactEmail: "  CONTATO@EXAMPLE.COM ",
      phone: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        name: "Ateliê Bela",
        slug: "barbearia",
        category: "NAIL_STUDIO",
        contactEmail: "contato@example.com",
        phone: null,
      });
    }
  });

  it("rejects invalid email addresses and unknown categories", () => {
    const result = companyFormSchema.safeParse({
      name: "Empresa",
      slug: "",
      category: "UNKNOWN",
      contactEmail: "inválido",
      phone: "",
    });

    expect(result.success).toBe(false);
  });

  it("allows an empty slug to be generated and rejects reserved or malformed slugs", () => {
    const defaultSlug = companyFormSchema.safeParse({
      name: "Empresa",
      slug: "",
      category: "OTHER",
      contactEmail: "contato@example.com",
      phone: "",
    });
    const reservedSlug = companyFormSchema.safeParse({
      name: "Empresa",
      slug: "admin",
      category: "OTHER",
      contactEmail: "contato@example.com",
      phone: "",
    });
    const malformedSlug = companyFormSchema.safeParse({
      name: "Empresa",
      slug: "barbearia/centro",
      category: "OTHER",
      contactEmail: "contato@example.com",
      phone: "",
    });

    expect(defaultSlug.success && defaultSlug.data.slug).toBeNull();
    expect(reservedSlug.success).toBe(false);
    expect(malformedSlug.success).toBe(false);
  });
});
