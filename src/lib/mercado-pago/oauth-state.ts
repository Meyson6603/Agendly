import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { getMercadoPagoConfig } from "./config";

export const MERCADO_PAGO_OAUTH_COOKIE = "agendly_mp_oauth_state";

const statePayloadSchema = z.object({
  companyId: z.string().min(1),
  nonce: z.string().min(32),
  issuedAt: z.number().int().positive(),
});

function signState(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createMercadoPagoOAuthState(companyId: string): string {
  const { clientSecret } = getMercadoPagoConfig();
  const payload = Buffer.from(
    JSON.stringify({
      companyId,
      nonce: randomBytes(32).toString("base64url"),
      issuedAt: Date.now(),
    }),
  ).toString("base64url");
  return `${payload}.${signState(payload, clientSecret)}`;
}

export function verifyMercadoPagoOAuthState(
  state: string,
  cookieState: string | undefined,
): string | null {
  if (!cookieState || state !== cookieState) {
    return null;
  }

  const [payload, signature, extra] = state.split(".");
  if (!payload || !signature || extra) {
    return null;
  }

  const { clientSecret } = getMercadoPagoConfig();
  const expected = Buffer.from(signState(payload, clientSecret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  const result = statePayloadSchema.safeParse(decoded);
  if (!result.success) {
    return null;
  }

  const age = Date.now() - result.data.issuedAt;
  if (age < 0 || age > 10 * 60_000) {
    return null;
  }
  return result.data.companyId;
}

export function getMercadoPagoAuthorizationUrl(state: string): string {
  const config = getMercadoPagoConfig();
  const url = new URL("https://auth.mercadopago.com/authorization");
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("platform_id", "mp");
  url.searchParams.set("scope", "offline_access");
  url.searchParams.set("state", state);
  url.searchParams.set("redirect_uri", config.redirectUri);
  return url.toString();
}
