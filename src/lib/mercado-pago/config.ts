import { PaymentConfigurationError } from "../domain-errors";

export type MercadoPagoConfig = {
  clientId: string;
  clientSecret: string;
  webhookSecret: string;
  tokenEncryptionKey: Buffer;
  redirectUri: string;
  sandbox: boolean;
};

export function getMercadoPagoTokenEncryptionKey(): Buffer {
  const encoded = process.env.MERCADO_PAGO_TOKEN_ENCRYPTION_KEY?.trim();
  if (!encoded) {
    throw new PaymentConfigurationError(
      "Configure MERCADO_PAGO_TOKEN_ENCRYPTION_KEY.",
    );
  }

  const key = Buffer.from(encoded, "base64");
  if (key.length !== 32) {
    throw new PaymentConfigurationError(
      "MERCADO_PAGO_TOKEN_ENCRYPTION_KEY deve conter 32 bytes em Base64.",
    );
  }
  return key;
}

export function getMercadoPagoConfig(): MercadoPagoConfig {
  const clientId = process.env.MERCADO_PAGO_CLIENT_ID?.trim();
  const clientSecret = process.env.MERCADO_PAGO_CLIENT_SECRET?.trim();
  const webhookSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim();
  const appUrl = process.env.APP_URL?.trim();

  if (!clientId || !clientSecret || !webhookSecret || !appUrl) {
    throw new PaymentConfigurationError(
      "Configure as credenciais e APP_URL do Mercado Pago.",
    );
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(appUrl);
  } catch {
    throw new PaymentConfigurationError("APP_URL deve ser uma URL válida.");
  }
  if (process.env.NODE_ENV === "production" && baseUrl.protocol !== "https:") {
    throw new PaymentConfigurationError("APP_URL deve usar HTTPS em produção.");
  }

  return {
    clientId,
    clientSecret,
    webhookSecret,
    tokenEncryptionKey: getMercadoPagoTokenEncryptionKey(),
    redirectUri: new URL("/api/mercado-pago/oauth/callback", baseUrl).toString(),
    sandbox: process.env.MERCADO_PAGO_SANDBOX?.trim().toLowerCase() === "true",
  };
}

export function isMercadoPagoConfigured(): boolean {
  return Boolean(
    process.env.MERCADO_PAGO_CLIENT_ID?.trim() &&
      process.env.MERCADO_PAGO_CLIENT_SECRET?.trim() &&
      process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim() &&
      process.env.MERCADO_PAGO_TOKEN_ENCRYPTION_KEY?.trim() &&
      process.env.APP_URL?.trim(),
  );
}
