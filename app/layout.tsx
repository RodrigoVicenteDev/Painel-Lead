import type { Metadata } from "next";
import "./globals.css";
import "./lead.css";

export const metadata: Metadata = {
  title: "Painel Lead — Gestão de leads",
  description: "Controle de contatos, agenda de retornos e funil de leads",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
