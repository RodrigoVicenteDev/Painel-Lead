"use client";

import { useRouter } from "next/navigation";

/** Linha de tabela clicável (respeita Ctrl/⌘+clique e botão do meio para abrir em nova aba). */
export default function TrClick({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <tr
      className="row-click"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a,button,input,select,textarea")) return;
        if (e.ctrlKey || e.metaKey) window.open(href, "_blank");
        else router.push(href);
      }}
      onAuxClick={(e) => {
        if (e.button === 1) window.open(href, "_blank");
      }}
    >
      {children}
    </tr>
  );
}
