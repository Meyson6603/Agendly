import { getPrismaClient } from "@/lib/prisma";

export function findCompanyMercadoPagoCredentials(companyId: string) {
  return getPrismaClient().company.findUnique({
    where: { id: companyId },
    select: {
      id: true,
      status: true,
      mercadoPagoUserId: true,
      mercadoPagoAccessTokenEncrypted: true,
      mercadoPagoRefreshTokenEncrypted: true,
      mercadoPagoTokenExpiresAt: true,
    },
  });
}

export function saveCompanyMercadoPagoCredentials(data: {
  companyId: string;
  userId: string;
  accessTokenEncrypted: string;
  refreshTokenEncrypted: string;
  tokenExpiresAt: Date;
}) {
  return getPrismaClient().company.updateMany({
    where: { id: data.companyId, status: "ACTIVE" },
    data: {
      mercadoPagoUserId: data.userId,
      mercadoPagoAccessTokenEncrypted: data.accessTokenEncrypted,
      mercadoPagoRefreshTokenEncrypted: data.refreshTokenEncrypted,
      mercadoPagoTokenExpiresAt: data.tokenExpiresAt,
    },
  });
}

export function findCompanyByMercadoPagoUserId(userId: string) {
  return getPrismaClient().company.findUnique({
    where: { mercadoPagoUserId: userId },
    select: { id: true, mercadoPagoUserId: true },
  });
}
