import type { Metadata } from "next";
import "./globals.css";

const appUrl = process.env.APP_URL?.trim();
const vercelHost =
  process.env.VERCEL_ENV === "preview"
    ? process.env.VERCEL_URL?.trim()
    : process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
const metadataUrl =
  process.env.VERCEL_ENV === "preview" && vercelHost
    ? `https://${vercelHost}`
    : appUrl || (vercelHost ? `https://${vercelHost}` : undefined);

if (process.env.NODE_ENV === "production" && !metadataUrl) {
  throw new Error(
    "Set APP_URL or enable Vercel system environment variables for sharing metadata.",
  );
}

const siteUrl = new URL(metadataUrl || "http://localhost:3000").origin;
const siteTitle = "Agendly | Agendamentos com mais cuidado";
const siteDescription =
  "Organize os agendamentos do seu negócio e tenha mais tempo para fazer o que ama.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "Agendly",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/opengraph-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html data-theme="light" lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
