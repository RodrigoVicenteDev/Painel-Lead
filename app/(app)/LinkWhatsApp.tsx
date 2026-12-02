"use client";

import { linkWhatsApp } from "@/lib/leads";
import { ABA_WHATSAPP, abrirWhatsApp, ehComputador } from "@/lib/whatsapp";

/**
 * Link de WhatsApp que, no computador, abre o WhatsApp Web sempre na MESMA aba.
 * Ctrl/⌘/Shift+clique e botão do meio continuam com o comportamento normal do navegador.
 */
export default function LinkWhatsApp({
  numero,
  texto,
  className,
  style,
  children,
}: {
  numero: string | null | undefined;
  texto?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const href = linkWhatsApp(numero, texto);
  if (!href) return null;
  return (
    <a
      href={href}
      target={ABA_WHATSAPP}
      className={className}
      style={style}
      title="Abrir no WhatsApp (sempre na mesma aba)"
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
        if (ehComputador()) {
          e.preventDefault();
          abrirWhatsApp(numero, texto);
        }
      }}
    >
      {children}
    </a>
  );
}
