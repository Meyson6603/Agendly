import { describe, expect, it } from "vitest";
import { resolvePostLoginDestination } from "./redirect";

describe("post-login destination", () => {
  it("sends the configured administrator to the admin dashboard", () => {
    expect(
      resolvePostLoginDestination(
        " Admin@example.com ",
        "admin@example.com",
        "company-1",
      ),
    ).toBe("/admin");
  });

  it("sends a business account to its workspace", () => {
    expect(
      resolvePostLoginDestination("owner@example.com", "admin@example.com", "company-1"),
    ).toBe("/dashboard");
  });

  it("sends a customer account to its appointments", () => {
    expect(
      resolvePostLoginDestination("other@example.com", "admin@example.com", null),
    ).toBe("/cliente");
  });
});
