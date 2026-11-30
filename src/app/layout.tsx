import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agendly | Agendamentos com mais cuidado",
  description:
    "Organize os agendamentos do seu negócio e tenha mais tempo para fazer o que ama.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html data-theme="light" lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
