import { Prisma } from "@/generated/prisma/client";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import {
  MercadoPagoAccountConflictError,
  PaymentConfigurationError,
} from "@/lib/domain-errors";
import { MercadoPagoApiError } from "@/lib/mercado-pago/api";
import {
  MERCADO_PAGO_OAUTH_COOKIE,
  verifyMercadoPagoOAuthState,
} from "@/lib/mercado-pago/oauth-state";
import { connectMercadoPagoCompany } from "@/services/mercado-pago-connection.service";

function dashboardRedirect(request: NextRequest, status: string) {
  const response = NextResponse.redirect(
    new URL(`/dashboard?payments=${encodeURIComponent(status)}`, request.url),
  );
  response.cookies.delete(MERCADO_PAGO_OAUTH_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const session = await auth();
  const companyId = session?.user.companyId;
  if (session?.user.role !== "BUSINESS_OWNER" || !companyId) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(MERCADO_PAGO_OAUTH_COOKIE);
    return response;
  }

  const params = request.nextUrl.searchParams;
  if (params.get("error")) {
    return dashboardRedirect(request, "cancelled");
  }

  const code = params.get("code");
  const state = params.get("state");
  const cookieState = request.cookies.get(MERCADO_PAGO_OAUTH_COOKIE)?.value;
  const stateCompanyId = state
    ? verifyMercadoPagoOAuthState(state, cookieState)
    : null;
  if (!code || !stateCompanyId || stateCompanyId !== companyId) {
    return dashboardRedirect(request, "connection_error");
  }

  try {
    await connectMercadoPagoCompany(companyId, code);
    return dashboardRedirect(request, "connected");
  } catch (error) {
    if (
      error instanceof PaymentConfigurationError ||
      error instanceof MercadoPagoApiError
    ) {
      return dashboardRedirect(request, "connection_error");
    }
    if (error instanceof MercadoPagoAccountConflictError) {
      return dashboardRedirect(request, "account_conflict");
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return dashboardRedirect(request, "account_already_linked");
    }
    throw error;
  }
}
