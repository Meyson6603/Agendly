import { randomBytes } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  decryptMercadoPagoToken,
  encryptMercadoPagoToken,
} from "./token-crypto";
import { PaymentConfigurationError } from "../domain-errors";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Mercado Pago token encryption", () => {
  it("encrypts tokens and only decrypts them with the same configured key", () => {
    vi.stubEnv(
      "MERCADO_PAGO_TOKEN_ENCRYPTION_KEY",
      randomBytes(32).toString("base64"),
    );
    const token = "private-access-token";
    const encrypted = encryptMercadoPagoToken(token);

    expect(encrypted).not.toContain(token);
    expect(decryptMercadoPagoToken(encrypted)).toBe(token);
  });

  it("rejects a token encrypted with a different key", () => {
    vi.stubEnv(
      "MERCADO_PAGO_TOKEN_ENCRYPTION_KEY",
      randomBytes(32).toString("base64"),
    );
    const encrypted = encryptMercadoPagoToken("private-access-token");
    vi.stubEnv(
      "MERCADO_PAGO_TOKEN_ENCRYPTION_KEY",
      randomBytes(32).toString("base64"),
    );

    expect(() => decryptMercadoPagoToken(encrypted)).toThrow();
  });

  it("rejects encryption keys that are not 32 bytes", () => {
    vi.stubEnv("MERCADO_PAGO_TOKEN_ENCRYPTION_KEY", "short");

    expect(() => encryptMercadoPagoToken("token")).toThrow(
      PaymentConfigurationError,
    );
  });
});
