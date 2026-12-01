import { describe, expect, it } from "vitest";
import { getBusinessSignupFormValues } from "./business-signup-form";

describe("business signup form state", () => {
  it("preserves submitted values and normalizes a displayed category label", () => {
    const formData = new FormData();
    formData.set("name", "Ana Souza");
    formData.set("businessName", "Ateliê Bela");
    formData.set("slug", "atelie-bela");
    formData.set("category", "Barbearia");
    formData.set("plan", "SOLO");
    formData.set("email", "ana@example.com");
    formData.set("terms", "on");

    expect(getBusinessSignupFormValues(formData)).toEqual({
      name: "Ana Souza",
      businessName: "Ateliê Bela",
      slug: "atelie-bela",
      category: "BARBERSHOP",
      plan: "SOLO",
      email: "ana@example.com",
      terms: true,
    });
  });
});
