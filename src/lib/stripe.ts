import Stripe from "stripe";
import { PaymentConfigurationError } from "@/lib/domain-errors";

let stripeClient: Stripe | undefined;

export function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new PaymentConfigurationError(
      "Configure STRIPE_SECRET_KEY para habilitar pagamentos.",
    );
  }

  stripeClient ??= new Stripe(secretKey);
  return stripeClient;
}

export function getAppOrigin(): string {
  const configuredUrl = process.env.APP_URL?.trim();
  const vercelHost = process.env.VERCEL_URL?.trim();
  if (process.env.NODE_ENV === "production" && !configuredUrl) {
    throw new PaymentConfigurationError(
      "Configure APP_URL com o domínio público de produção.",
    );
  }
  const rawUrl =
    configuredUrl ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new PaymentConfigurationError("APP_URL deve ser uma URL válida.");
  }

  if (
    process.env.NODE_ENV === "production" &&
    url.protocol !== "https:" &&
    url.hostname !== "localhost"
  ) {
    throw new PaymentConfigurationError("APP_URL deve usar HTTPS em produção.");
  }

  return url.origin;
}
