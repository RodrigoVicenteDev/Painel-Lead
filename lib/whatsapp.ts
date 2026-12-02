// Abertura do WhatsApp no navegador (só cliente).
//
// No computador: abre o WhatsApp Web numa aba com NOME FIXO — o navegador reaproveita a
// mesma aba a cada clique (só troca a conversa), em vez de abrir uma aba nova toda vez.
// Limitação do navegador: só dá para reaproveitar a aba que o próprio painel abriu
// (uma aba do WhatsApp Web aberta à mão não pode ser controlada pelo site).
// No celular: usa wa.me, que abre o aplicativo.
import { linkWhatsApp, linkWhatsAppWeb } from "./leads";

export const ABA_WHATSAPP = "painel-lead-whatsapp";

export function ehComputador(): boolean {
  if (typeof window === "undefined") return false;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return false;
  return window.matchMedia?.("(pointer: fine)").matches ?? true;
}

/** Abre a conversa (com o texto, se houver). Retorna false se não houver número. */
export function abrirWhatsApp(numero: string | null | undefined, texto?: string): boolean {
  if (ehComputador()) {
    const url = linkWhatsAppWeb(numero, texto);
    if (!url) return false;
    // sem "noopener": é ele que impede o navegador de achar a aba pelo nome
    const aba = window.open(url, ABA_WHATSAPP);
    aba?.focus();
    return true;
  }
  const url = linkWhatsApp(numero, texto);
  if (!url) return false;
  window.open(url, "_blank");
  return true;
}
