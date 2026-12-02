import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyMercadoPagoWebhookSignature } from "./webhook-signature";

describe("Mercado Pago webhook signature verification", () => {
  it("accepts a valid signature and rejects a different request id", () => {
    const secret = "test-webhook-secret";
    const timestamp = "1704908010";
    const requestId = "request-123";
    const dataId = "PAYMENT-456";
    const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;
    const signature = createHmac("sha256", secret).update(manifest).digest("hex");
    const input = {
      signature: `ts=${timestamp},v1=${signature}`,
      requestId,
      dataId,
      secret,
    };

    expect(verifyMercadoPagoWebhookSignature(input)).toBe(true);
    expect(
      verifyMercadoPagoWebhookSignature({ ...input, requestId: "other-request" }),
    ).toBe(false);
  });

  it("rejects incomplete or malformed signature headers", () => {
    expect(
      verifyMercadoPagoWebhookSignature({
        signature: "v1=invalid",
        requestId: null,
        dataId: "123",
        secret: "test-webhook-secret",
      }),
    ).toBe(false);
  });
});
