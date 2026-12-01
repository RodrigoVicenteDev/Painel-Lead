const TZ = "America/Sao_Paulo";

export function brl(v: number | string | null | undefined): string {
  const n = typeof v === "string" ? Number(v) : v ?? 0;
  return (n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Data de hoje no fuso de São Paulo, formato YYYY-MM-DD. */
export function hojeISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

/** Soma dias a uma data YYYY-MM-DD (sem mexer com fuso). */
export function addDias(iso: string, dias: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + dias));
  return dt.toISOString().slice(0, 10);
}

/** Diferença em dias entre duas datas YYYY-MM-DD (b - a). */
export function diffDias(a: string, b: string): number {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

export function dataBr(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const s = typeof d === "string" ? d : d.toISOString().slice(0, 10);
  const [y, m, dia] = s.slice(0, 10).split("-");
  return `${dia}/${m}/${y}`;
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "01/dez" a partir de YYYY-MM-DD */
export function dataCurta(d: string | null | undefined): string {
  if (!d) return "—";
  const [, m, dia] = d.slice(0, 10).split("-");
  return `${dia}/${MESES[Number(m) - 1]}`;
}

/** { d: "01", m: "dez" } para os blocos de data da agenda */
export function diaMes(d: string): { d: string; m: string } {
  const [, m, dia] = d.slice(0, 10).split("-");
  return { d: dia, m: MESES[Number(m) - 1] };
}

/** "01/dez 09:12" no fuso de SP */
export function dataHora(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  const partes = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(dt);
  const p = (t: string) => partes.find((x) => x.type === t)?.value ?? "";
  return `${p("day")}/${MESES[Number(p("month")) - 1]} ${p("hour")}:${p("minute")}`;
}

/** "há 5 min", "há 3h", "ontem", "4 dias", "2 meses" */
export function tempoRelativo(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  const min = Math.floor((Date.now() - dt.getTime()) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  const dias = Math.floor(h / 24);
  if (dias === 1) return "ontem";
  if (dias < 30) return `${dias} dias`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? "1 mês" : `${meses} meses`;
}

/**
 * Converte valor digitado no padrão brasileiro em número.
 * "8.000" -> 8000 · "8.000,50" -> 8000.5 · "R$ 1.234" -> 1234 · "8000.5" -> 8000.5 · "100000.0" -> 100000
 */
export function parseValorBR(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  let s = String(v).replace(/[^\d,.-]/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); // 1.234,56
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); // 8.000 / 1.234.567
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Só os dígitos de um telefone */
export function digitos(s: string | null | undefined): string {
  return (s ?? "").replace(/\D/g, "");
}

/** Formata "+5511987200032" / "11987200032" como "(11) 98720-0032" */
export function fone(s: string | null | undefined): string {
  if (!s) return "";
  let d = digitos(s);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return s;
}
