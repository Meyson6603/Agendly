import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyMercadoPagoWebhookSignature(input: {
  signature: string | null;
  requestId: string | null;
  dataId: string | null;
  secret: string;
}): boolean {
  if (!input.signature || !input.requestId || !input.dataId) {
    return false;
  }

  const fields = new Map(
    input.signature.split(",").map((part) => {
      const [key, value] = part.trim().split("=", 2);
      return [key, value] as const;
    }),
  );
  const timestamp = fields.get("ts");
  const receivedSignature = fields.get("v1");
  if (
    !timestamp ||
    !/^\d+$/.test(timestamp) ||
    !receivedSignature ||
    !/^[a-f0-9]{64}$/i.test(receivedSignature)
  ) {
    return false;
  }

  const manifest = `id:${input.dataId.toLowerCase()};request-id:${input.requestId};ts:${timestamp};`;
  const expected = createHmac("sha256", input.secret).update(manifest).digest();
  const received = Buffer.from(receivedSignature, "hex");
  return expected.length === received.length && timingSafeEqual(expected, received);
}
