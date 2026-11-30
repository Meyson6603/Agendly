import { describe, expect, it } from "vitest";
import { customerRegisterSchema, loginSchema, registerSchema } from "./auth";

describe("auth schemas", () => {
  it("accepts valid login details and trims the email", () => {
    const result = loginSchema.safeParse({
      email: "  owner@example.com ",
      password: "securepass",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("owner@example.com");
    }
  });

  it("rejects short passwords and invalid email addresses", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "short",
    });

    expect(result.success).toBe(false);
  });

  it("requires the business name and accepted terms on registration", () => {
    const result = registerSchema.safeParse({
      name: "Ana",
      email: "ana@example.com",
      password: "securepass",
      terms: "on",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a complete business registration", () => {
    const result = registerSchema.safeParse({
      name: "Ana Souza",
      businessName: "Ateliê Bela",
      category: "NAIL_STUDIO",
      email: "ANA@example.com",
      password: "securepass",
      terms: "on",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("ana@example.com");
    }
  });

  it("requires terms for customer account creation", () => {
    const result = customerRegisterSchema.safeParse({
      name: "Ana Souza",
      email: "ana@example.com",
      password: "securepass",
    });

    expect(result.success).toBe(false);
  });
});
