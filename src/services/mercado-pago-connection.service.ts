import { z } from "zod";
import {
  MercadoPagoAccountConflictError,
  PaymentAccountNotReadyError,
} from "@/lib/domain-errors";
import { mercadoPagoOAuthRequest } from "@/lib/mercado-pago/api";
import { getMercadoPagoConfig } from "@/lib/mercado-pago/config";
import {
  decryptMercadoPagoToken,
  encryptMercadoPagoToken,
} from "@/lib/mercado-pago/token-crypto";
import {
  findCompanyMercadoPagoCredentials,
  saveCompanyMercadoPagoCredentials,
} from "@/repositories/mercado-pago.repository";

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  user_id: z.union([z.string().min(1), z.number().int().positive()]),
});

export async function connectMercadoPagoCompany(
  companyId: string,
  authorizationCode: string,
): Promise<void> {
  const config = getMercadoPagoConfig();
  const response = await mercadoPagoOAuthRequest({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: "authorization_code",
    code: authorizationCode,
    redirect_uri: config.redirectUri,
    ...(config.sandbox ? { test_token: "true" } : {}),
  });
  const result = tokenResponseSchema.safeParse(response);
  if (!result.success) {
    throw new Error("O Mercado Pago retornou credenciais OAuth inválidas.");
  }

  const existing = await findCompanyMercadoPagoCredentials(companyId);
  if (
    existing?.mercadoPagoUserId &&
    existing.mercadoPagoUserId !== String(result.data.user_id)
  ) {
    throw new MercadoPagoAccountConflictError();
  }

  const saved = await saveCompanyMercadoPagoCredentials({
    companyId,
    userId: String(result.data.user_id),
    accessTokenEncrypted: encryptMercadoPagoToken(result.data.access_token),
    refreshTokenEncrypted: encryptMercadoPagoToken(result.data.refresh_token),
    tokenExpiresAt: new Date(Date.now() + result.data.expires_in * 1000),
  });
  if (saved.count !== 1) {
    throw new Error("A empresa não está ativa para conectar o Mercado Pago.");
  }
}
const refreshes = new Map<string, Promise<string>>();

async function refreshMercadoPagoAccessToken(
  companyId: string,
  refreshToken: string,
): Promise<string> {
  const config = getMercadoPagoConfig();
  const response = await mercadoPagoOAuthRequest({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    ...(config.sandbox ? { test_token: "true" } : {}),
  });
  const result = tokenResponseSchema.safeParse(response);
  if (!result.success) {
    throw new PaymentAccountNotReadyError();
  }

  const saved = await saveCompanyMercadoPagoCredentials({
    companyId,
    userId: String(result.data.user_id),
    accessTokenEncrypted: encryptMercadoPagoToken(result.data.access_token),
    refreshTokenEncrypted: encryptMercadoPagoToken(result.data.refresh_token),
    tokenExpiresAt: new Date(Date.now() + result.data.expires_in * 1000),
  });
  if (saved.count !== 1) {
    throw new PaymentAccountNotReadyError();
  }
  return result.data.access_token;
}

export async function getMercadoPagoAccessToken(companyId: string): Promise<string> {
  const company = await findCompanyMercadoPagoCredentials(companyId);
  if (
    !company ||
    company.status !== "ACTIVE" ||
    !company.mercadoPagoUserId ||
    !company.mercadoPagoAccessTokenEncrypted ||
    !company.mercadoPagoRefreshTokenEncrypted ||
    !company.mercadoPagoTokenExpiresAt
  ) {
    throw new PaymentAccountNotReadyError();
  }

  if (company.mercadoPagoTokenExpiresAt.getTime() > Date.now() + 5 * 60_000) {
    return decryptMercadoPagoToken(company.mercadoPagoAccessTokenEncrypted);
  }

  const currentRefresh = refreshes.get(companyId);
  if (currentRefresh) {
    return currentRefresh;
  }

  const refreshToken = decryptMercadoPagoToken(company.mercadoPagoRefreshTokenEncrypted);
  const refresh = refreshMercadoPagoAccessToken(companyId, refreshToken);
  refreshes.set(companyId, refresh);
  try {
    return await refresh;
  } finally {
    if (refreshes.get(companyId) === refresh) {
      refreshes.delete(companyId);
    }
  }
}
