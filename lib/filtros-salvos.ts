// Lembra os filtros da lista de Leads (query string) no navegador, para o
// "Voltar para Leads" reabrir a lista do jeito que estava.
const CHAVE = "painel-lead:filtros-leads";

export function salvarFiltrosLeads(search: string) {
  try {
    localStorage.setItem(CHAVE, search.startsWith("?") || search === "" ? search : `?${search}`);
  } catch {
    // modo privado / storage cheio: só não lembra
  }
}

/** "/leads?..." com os últimos filtros usados, ou "/leads" se não houver. */
export function urlLeadsSalva(): string {
  try {
    const s = localStorage.getItem(CHAVE) ?? "";
    return /^\?[^#]*$/.test(s) && s.length > 1 ? `/leads${s}` : "/leads";
  } catch {
    return "/leads";
  }
}
