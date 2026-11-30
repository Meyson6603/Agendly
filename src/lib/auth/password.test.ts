import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("verifies the password that was hashed", async () => {
    const hash = await hashPassword("agendly-password");

    await expect(verifyPassword("agendly-password", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("rejects malformed stored hashes", async () => {
    await expect(verifyPassword("agendly-password", "not-a-hash")).resolves.toBe(false);
  });
});
