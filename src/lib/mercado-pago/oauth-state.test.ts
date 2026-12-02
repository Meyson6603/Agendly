import { randomBytes } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createMercadoPagoOAuthState,
  verifyMercadoPagoOAuthState,
} from "./oauth-state";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

function configureMercadoPago() {
  vi.stubEnv("MERCADO_PAGO_CLIENT_ID", "test-client-id");
  vi.stubEnv("MERCADO_PAGO_CLIENT_SECRET", "test-client-secret");
  vi.stubEnv("MERCADO_PAGO_WEBHOOK_SECRET", "test-webhook-secret");
  vi.stubEnv(
    "MERCADO_PAGO_TOKEN_ENCRYPTION_KEY",
    randomBytes(32).toString("base64"),
  );
  vi.stubEnv("APP_URL", "http://localhost:3000");
}

describe("Mercado Pago OAuth state", () => {
  it("binds the callback to the initiating company and browser cookie", () => {
    configureMercadoPago();
    const state = createMercadoPagoOAuthState("company_123");

    expect(verifyMercadoPagoOAuthState(state, state)).toBe("company_123");
    expect(verifyMercadoPagoOAuthState(state, "different-cookie")).toBeNull();
  });

  it("rejects expired state values", () => {
    configureMercadoPago();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-02T12:00:00.000Z"));
    const state = createMercadoPagoOAuthState("company_123");
    vi.setSystemTime(new Date("2026-12-02T12:11:00.000Z"));

    expect(verifyMercadoPagoOAuthState(state, state)).toBeNull();
  });
});
