import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { PaymentConfigurationError } from "@/lib/domain-errors";
import {
  getMercadoPagoAuthorizationUrl,
  createMercadoPagoOAuthState,
  MERCADO_PAGO_OAUTH_COOKIE,
} from "@/lib/mercado-pago/oauth-state";

export async function GET(request: NextRequest) {
  const session = await auth();
  const companyId = session?.user.companyId;
  if (session?.user.role !== "BUSINESS_OWNER" || !companyId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const state = createMercadoPagoOAuthState(companyId);
    const response = NextResponse.redirect(getMercadoPagoAuthorizationUrl(state));
    response.cookies.set(MERCADO_PAGO_OAUTH_COOKIE, state, {
      httpOnly: true,
      maxAge: 10 * 60,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    return response;
  } catch (error) {
    if (error instanceof PaymentConfigurationError) {
      return NextResponse.redirect(
        new URL("/dashboard?payments=unconfigured", request.url),
      );
    }
    throw error;
  }
}
