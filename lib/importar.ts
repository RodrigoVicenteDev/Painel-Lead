// Importação de planilhas (.xlsx/.xls/.csv) — roda no servidor (server action) e no script CLI.
import * as XLSX from "xlsx";
import { inArray } from "drizzle-orm";
import { db, schema } from "./db";
import { digitos, parseValorBR } from "./format";
import { CAMPOS, type CampoChave, type Mapeamento, sugerirMapeamento } from "./importar-campos";

type NovoLead = typeof schema.lead.$inferInsert;

export type Planilha = {
  aba: string;
  abas: string[];
  cabecalhos: string[];
  linhas: unknown[][]; // sem o cabeçalho, sem linhas vazias
};

export function lerPlanilha(buf: Buffer, aba?: string): Planilha {
  const wb = XLSX.read(buf, { type: "buffer", cellDates: true });
  const nomeAba = aba && wb.SheetNames.includes(aba) ? aba : wb.SheetNames[0];
  const ws = wb.Sheets[nomeAba];
  const todas = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: null, raw: true, blankrows: false });
  const [cab = [], ...resto] = todas;
  const cabecalhos = cab.map((c) => String(c ?? "").trim());
  const linhas = resto.filter((r) => Array.isArray(r) && r.some((c) => c !== null && String(c).trim() !== ""));
  return { aba: nomeAba, abas: wb.SheetNames, cabecalhos, linhas };
}

// ------------------------------------------------------------------ limpeza

function txt(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/\s+/g, " ").trim();
  return s === "" ? null : s;
}

function limparSite(v: unknown): string | null {
  const s = txt(v);
  if (!s || s.startsWith("#") || !s.includes(".")) return null; // lixo de raspagem, ex.: "#m-more"
  return s;
}

function limparEmail(v: unknown): string | null {
  const s = txt(v)?.toLowerCase() ?? null;
  return s && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : null;
}

function limparCnpj(v: unknown): string | null {
  const s = txt(v);
  if (!s) return null;
  const d = digitos(s);
  if (d.length !== 14) return s;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

function limparNumero(v: unknown, casas = 2): string | null {
  const n = parseValorBR(v);
  return n === null ? null : n.toFixed(casas);
}

function limparInteiro(v: unknown): number | null {
  const n = parseValorBR(v);
  return n === null ? null : Math.round(n);
}

function limparData(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return null;
  if (v instanceof Date && !isNaN(v.getTime())) return v.toISOString().slice(0, 10);
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return null;
}

function limparUf(v: unknown): string | null {
  return txt(v)?.toUpperCase() ?? null;
}

export function normalizarLinha(linha: unknown[], map: Mapeamento): Partial<NovoLead> {
  const v = (c: CampoChave) => {
    const i = map[c];
    return i === undefined || i < 0 ? null : linha[i] ?? null;
  };
  return {
    nome: txt(v("nome")) ?? undefined,
    razaoSocial: txt(v("razaoSocial")),
    cnpj: limparCnpj(v("cnpj")),
    ie: txt(v("ie")),
    contato: txt(v("contato")),
    cargo: txt(v("cargo")),
    email: limparEmail(v("email")),
    telefone: txt(v("telefone")),
    whatsapp: txt(v("whatsapp")),
    site: limparSite(v("site")),
    logradouro: txt(v("logradouro")),
    numero: txt(v("numero")),
    bairro: txt(v("bairro")),
    cidade: txt(v("cidade")),
    uf: limparUf(v("uf")),
    cep: txt(v("cep")),
    enderecoCompleto: txt(v("enderecoCompleto")),
    perfilUrl: txt(v("perfilUrl")),
    porte: txt(v("porte")),
    capitalSocial: limparNumero(v("capitalSocial")),
    situacao: txt(v("situacao"))?.toUpperCase() ?? null,
    dataAbertura: limparData(v("dataAbertura")),
    cnae: txt(v("cnae")),
    qtdSocios: limparInteiro(v("qtdSocios")),
    observacoes: txt(v("observacoes")),
  };
}

// ------------------------------------------------------------------ preparo + dedupe

const INATIVAS = ["INAPTA", "BAIXADA", "SUSPENSA", "NULA"];

export type OpcoesImport = {
  origem: string;
  ignorarInativas: boolean;
};

export type LinhaPreparada = {
  dados: Partial<NovoLead>;
  resultado: "novo" | "duplicado" | "sem_nome" | "inativa";
};

export type Preparo = {
  total: number;
  novos: number;
  duplicados: number;
  semNome: number;
  inativas: number; // ignoradas por opção
  inativasNaBase: number; // INAPTA/BAIXADA que entrariam (quando não ignoradas)
  cnpjRepetido: number; // linhas novas cujo CNPJ aparece mais de uma vez
  linhas: LinhaPreparada[];
};

/** chave de duplicidade: link de origem > CNPJ > nome+telefone */
function chave(d: Partial<NovoLead>): string {
  if (d.perfilUrl) return "p:" + d.perfilUrl.toLowerCase();
  if (d.cnpj) return "c:" + digitos(d.cnpj);
  return "n:" + (d.nome ?? "").toLowerCase() + "|" + digitos(d.telefone);
}

export async function prepararImportacao(pl: Planilha, map: Mapeamento, opts: OpcoesImport): Promise<Preparo> {
  const normalizadas = pl.linhas.map((l) => normalizarLinha(l, map));

  // chaves que já existem no banco
  const perfis = normalizadas.map((d) => d.perfilUrl).filter((x): x is string => !!x);
  const cnpjs = normalizadas.filter((d) => !d.perfilUrl && d.cnpj).map((d) => d.cnpj!);
  const existentes = new Set<string>();
  if (perfis.length) {
    const rows = await db.select({ p: schema.lead.perfilUrl }).from(schema.lead).where(inArray(schema.lead.perfilUrl, perfis));
    rows.forEach((r) => r.p && existentes.add("p:" + r.p.toLowerCase()));
  }
  if (cnpjs.length) {
    const rows = await db.select({ c: schema.lead.cnpj }).from(schema.lead).where(inArray(schema.lead.cnpj, cnpjs));
    rows.forEach((r) => r.c && existentes.add("c:" + digitos(r.c)));
  }
  // leads sem perfil/CNPJ: compara nome+telefone com a base inteira (bases pequenas, ok)
  if (normalizadas.some((d) => !d.perfilUrl && !d.cnpj)) {
    const rows = await db.select({ n: schema.lead.nome, t: schema.lead.telefone }).from(schema.lead);
    rows.forEach((r) => existentes.add("n:" + r.n.toLowerCase() + "|" + digitos(r.t)));
  }

  const vistos = new Set<string>();
  const linhas: LinhaPreparada[] = normalizadas.map((dados) => {
    if (!dados.nome) return { dados, resultado: "sem_nome" };
    const k = chave(dados);
    if (existentes.has(k) || vistos.has(k)) return { dados, resultado: "duplicado" };
    vistos.add(k);
    if (opts.ignorarInativas && dados.situacao && INATIVAS.includes(dados.situacao)) {
      return { dados, resultado: "inativa" };
    }
    return { dados, resultado: "novo" };
  });

  const novos = linhas.filter((l) => l.resultado === "novo");
  const contagemCnpj = new Map<string, number>();
  novos.forEach((l) => l.dados.cnpj && contagemCnpj.set(digitos(l.dados.cnpj), (contagemCnpj.get(digitos(l.dados.cnpj)) ?? 0) + 1));

  return {
    total: linhas.length,
    novos: novos.length,
    duplicados: linhas.filter((l) => l.resultado === "duplicado").length,
    semNome: linhas.filter((l) => l.resultado === "sem_nome").length,
    inativas: linhas.filter((l) => l.resultado === "inativa").length,
    inativasNaBase: novos.filter((l) => l.dados.situacao && INATIVAS.includes(l.dados.situacao)).length,
    cnpjRepetido: novos.filter((l) => l.dados.cnpj && (contagemCnpj.get(digitos(l.dados.cnpj)) ?? 0) > 1).length,
    linhas,
  };
}

export async function executarImportacao(prep: Preparo, opts: OpcoesImport, arquivo: string): Promise<number> {
  const novos = prep.linhas.filter((l) => l.resultado === "novo").map((l) => l.dados as NovoLead);
  if (!novos.length) return 0;

  await db.transaction(async (tx) => {
    for (let i = 0; i < novos.length; i += 200) {
      const lote = novos.slice(i, i + 200).map((d) => ({ ...d, origem: opts.origem }));
      const ids = await tx.insert(schema.lead).values(lote).returning({ id: schema.lead.id });
      await tx.insert(schema.interacao).values(
        ids.map((r) => ({ leadId: r.id, tipo: "sistema" as const, descricao: `Importado da planilha ${arquivo}.` })),
      );
    }
  });
  return novos.length;
}

/** Mapeamento a partir do que veio do formulário (JSON campo -> índice), validado contra os campos conhecidos. */
export function lerMapeamento(json: string, qtdColunas: number): Mapeamento {
  const bruto = JSON.parse(json || "{}") as Record<string, unknown>;
  const map: Mapeamento = {};
  for (const c of CAMPOS) {
    const i = Number(bruto[c.chave]);
    if (Number.isInteger(i) && i >= 0 && i < qtdColunas) map[c.chave] = i;
  }
  return map;
}

export { sugerirMapeamento };
