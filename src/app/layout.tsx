import type { Metadata } from "next";
import "./globals.css";

const appUrl = process.env.APP_URL?.trim();
if (process.env.NODE_ENV === "production" && !appUrl) {
  throw new Error("Configure APP_URL to enable production sharing metadata.");
}

const siteUrl = new URL(appUrl || "http://localhost:3000").origin;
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
