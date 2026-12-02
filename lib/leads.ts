// Constantes e helpers de domínio — seguro para usar no cliente e no servidor.
import { digitos } from "./format";

export const STATUS = ["novo", "em_contato", "quente", "negociando", "ganho", "perdido", "infrutifero"] as const;
export type Status = (typeof STATUS)[number];

export const STATUS_LABEL: Record<Status, string> = {
  novo: "Novo",
  em_contato: "Em contato",
  quente: "Quente",
  negociando: "Negociando",
  ganho: "Ganho",
  perdido: "Perdido",
  infrutifero: "Infrutífero",
};

export const STATUS_BADGE: Record<Status, string> = {
  novo: "badge-neutral",
  em_contato: "badge-info",
  quente: "badge-danger",
  negociando: "badge-warn",
  ganho: "badge-ok",
  perdido: "badge-alert",
  infrutifero: "badge-neutral",
};

/** Etapas que aparecem no funil/kanban (encerrados ficam fora). */
export const FUNIL: Status[] = ["novo", "em_contato", "quente", "negociando", "ganho"];

/** Encerrados: saem das listas/agenda, mantêm histórico, podem ser reabertos. */
export const ENCERRADOS = ["perdido", "infrutifero"] as const satisfies readonly Status[];
export type Encerrado = (typeof ENCERRADOS)[number];
export function encerrado(s: Status): s is Encerrado {
  return (ENCERRADOS as readonly string[]).includes(s);
}

export const TIPO_LABEL: Record<string, string> = {
  whatsapp: "WhatsApp",
  ligacao: "Ligação",
  email: "E-mail",
  reuniao: "Reunião",
  nota: "Nota",
  alteracao: "Alteração de cadastro",
  status: "Mudança de etapa",
  sistema: "Sistema",
};

/** Classe extra do "dot" da timeline (cores definidas em globals.css) */
export const TIPO_DOT: Record<string, string> = {
  whatsapp: "wa",
  ligacao: "call",
  email: "mail",
  reuniao: "",
  nota: "",
  alteracao: "edit",
  status: "edit",
  sistema: "",
};

/** Tipos que contam como "contato de verdade" (atualizam o último contato) */
export const TIPOS_CONTATO = ["whatsapp", "ligacao", "email", "reuniao"] as const;

/** Perdido: falei com a empresa e disseram não */
export const MOTIVOS_PERDA = [
  "Não tem interesse",
  "Já tem fornecedor",
  "Sem perfil / fora do público",
  "Preço",
  "Outro",
];

/** Infrutífero: não consegui contato */
export const MOTIVOS_INFRUTIFERO = [
  "Telefone não existe / errado",
  "Ninguém atende / não retorna",
  "WhatsApp sem resposta",
  "E-mail inválido (volta)",
  "Empresa fechou / inativa",
  "Sem contatos reais",
  "Outro",
];

export const ENCERRAMENTO: Record<Encerrado, { titulo: string; explica: string; motivos: string[] }> = {
  perdido: { titulo: "Perdido", explica: "Falei com a empresa e disseram não.", motivos: MOTIVOS_PERDA },
  infrutifero: {
    titulo: "Infrutífero",
    explica: "Não consegui contato: telefone errado, ninguém atende, sem contatos reais…",
    motivos: MOTIVOS_INFRUTIFERO,
  },
};

/** Filtro por canal de contato disponível */
export const FILTRO_CANAL = [
  ["whatsapp", "Com WhatsApp"],
  ["email", "Com e-mail"],
  ["ambos", "Com WhatsApp e e-mail"],
  ["nenhum", "Sem WhatsApp nem e-mail"],
] as const;

export const MOTIVOS_LEMBRETE = [
  "Retornar contato",
  "Cobrar resposta",
  "Cobrar proposta",
  "Enviar material",
  "Reunião",
  "Outro",
];

export const CATEGORIAS_LINK = ["Apresentação", "Vídeos", "Materiais", "Geral"];

// ---------------------------------------------------------------- templates

export const VARIAVEIS = [
  { chave: "contato", desc: "primeiro nome do contato" },
  { chave: "empresa", desc: "nome da empresa" },
  { chave: "razao_social", desc: "razão social" },
  { chave: "cidade", desc: "cidade" },
  { chave: "meu_nome", desc: "seu nome" },
];

export type DadosTemplate = {
  contato?: string | null;
  empresa?: string | null;
  razao_social?: string | null;
  cidade?: string | null;
  meu_nome?: string | null;
};

/** Substitui {{variaveis}} e limpa sobras quando o dado não existe ("Olá , tudo" -> "Olá, tudo"). */
export function renderTemplate(texto: string, dados: DadosTemplate): string {
  const valores: Record<string, string> = {
    contato: (dados.contato ?? "").trim().split(/\s+/)[0] ?? "",
    empresa: dados.empresa ?? "",
    razao_social: dados.razao_social || dados.empresa || "",
    cidade: dados.cidade ?? "",
    meu_nome: (dados.meu_nome ?? "").trim().split(/\s+/)[0] ?? "",
  };
  return texto
    .replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k: string) => (k in valores ? valores[k] : m))
    .replace(/[ \t]+([,.!?;])/g, "$1")
    // variável vazia entre vírgulas: "Olá, ," -> "Olá," (não mexe em "..." nem "?!")
    .replace(/([,;])(?:[ \t]*[,;])+/g, "$1")
    .replace(/[ \t]{2,}/g, " ");
}

/** Número no formato internacional só com dígitos (55 + DDD + número), ou null. */
export function numeroWhatsApp(numero: string | null | undefined): string | null {
  let d = digitos(numero);
  if (!d) return null;
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return d;
}

/** Link wa.me com o texto já preenchido (abre o app no celular). Retorna null se não houver número. */
export function linkWhatsApp(numero: string | null | undefined, texto?: string): string | null {
  const d = numeroWhatsApp(numero);
  if (!d) return null;
  return `https://wa.me/${d}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}

/** Link direto do WhatsApp Web (sem a página intermediária do wa.me). */
export function linkWhatsAppWeb(numero: string | null | undefined, texto?: string): string | null {
  const d = numeroWhatsApp(numero);
  if (!d) return null;
  return `https://web.whatsapp.com/send?phone=${d}${texto ? `&text=${encodeURIComponent(texto)}` : ""}`;
}

export function linkEmail(email: string | null | undefined, assunto?: string | null, corpo?: string): string | null {
  if (!email) return null;
  const q = new URLSearchParams();
  if (assunto) q.set("subject", assunto);
  if (corpo) q.set("body", corpo);
  const qs = q.toString().replace(/\+/g, "%20");
  return `mailto:${email}${qs ? `?${qs}` : ""}`;
}
