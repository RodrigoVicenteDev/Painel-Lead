"use server";

import { revalidatePath } from "next/cache";
import { exigirSessao } from "@/lib/auth";
import { executarImportacao, lerMapeamento, lerPlanilha, prepararImportacao, sugerirMapeamento } from "@/lib/importar";
import type { Mapeamento } from "@/lib/importar-campos";

const LIMITE = 10 * 1024 * 1024;

async function abrir(fd: FormData) {
  const arquivo = fd.get("arquivo");
  if (!(arquivo instanceof File) || arquivo.size === 0) throw new Error("Escolha um arquivo .xlsx, .xls ou .csv.");
  if (arquivo.size > LIMITE) throw new Error("Arquivo maior que 10 MB.");
  const aba = String(fd.get("aba") ?? "") || undefined;
  const pl = lerPlanilha(Buffer.from(await arquivo.arrayBuffer()), aba);
  return { pl, nome: arquivo.name };
}

function opcoes(fd: FormData, nome: string) {
  return {
    origem: String(fd.get("origem") ?? "").trim() || `Planilha ${nome.replace(/\.[^.]+$/, "")}`,
    ignorarInativas: fd.get("ignorarInativas") === "on",
  };
}

export type Analise =
  | { erro: string }
  | { aba: string; abas: string[]; cabecalhos: string[]; exemplos: string[]; total: number; sugerido: Mapeamento };

export async function analisarPlanilha(fd: FormData): Promise<Analise> {
  await exigirSessao();
  try {
    const { pl } = await abrir(fd);
    if (!pl.cabecalhos.length) return { erro: "A aba escolhida está vazia." };
    // exemplo de cada coluna: primeiro valor não vazio
    const exemplos = pl.cabecalhos.map((_, i) => {
      const v = pl.linhas.find((l) => l[i] !== null && l[i] !== undefined && String(l[i]).trim() !== "")?.[i];
      return v === undefined || v === null ? "" : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 80);
    });
    return { aba: pl.aba, abas: pl.abas, cabecalhos: pl.cabecalhos, exemplos, total: pl.linhas.length, sugerido: sugerirMapeamento(pl.cabecalhos) };
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Não consegui ler a planilha." };
  }
}

export type Previa =
  | { erro: string }
  | {
      total: number;
      novos: number;
      duplicados: number;
      semNome: number;
      inativas: number;
      inativasNaBase: number;
      cnpjRepetido: number;
      origem: string;
      amostra: { nome: string; cidade: string | null; cnpj: string | null; whatsapp: string | null; email: string | null; situacao: string | null }[];
    };

export async function previsualizar(fd: FormData): Promise<Previa> {
  await exigirSessao();
  try {
    const { pl, nome } = await abrir(fd);
    const map = lerMapeamento(String(fd.get("mapa") ?? "{}"), pl.cabecalhos.length);
    if (map.nome === undefined) return { erro: "Escolha qual coluna é o nome da empresa." };
    const op = opcoes(fd, nome);
    const prep = await prepararImportacao(pl, map, op);
    return {
      total: prep.total,
      novos: prep.novos,
      duplicados: prep.duplicados,
      semNome: prep.semNome,
      inativas: prep.inativas,
      inativasNaBase: prep.inativasNaBase,
      cnpjRepetido: prep.cnpjRepetido,
      origem: op.origem,
      amostra: prep.linhas
        .filter((l) => l.resultado === "novo")
        .slice(0, 8)
        .map(({ dados: d }) => ({
          nome: d.nome!,
          cidade: d.cidade ?? null,
          cnpj: d.cnpj ?? null,
          whatsapp: d.whatsapp ?? null,
          email: d.email ?? null,
          situacao: d.situacao ?? null,
        })),
    };
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Não consegui ler a planilha." };
  }
}

export async function importarPlanilha(fd: FormData): Promise<{ erro: string } | { importados: number }> {
  await exigirSessao();
  try {
    const { pl, nome } = await abrir(fd);
    const map = lerMapeamento(String(fd.get("mapa") ?? "{}"), pl.cabecalhos.length);
    if (map.nome === undefined) return { erro: "Escolha qual coluna é o nome da empresa." };
    const op = opcoes(fd, nome);
    const prep = await prepararImportacao(pl, map, op);
    const importados = await executarImportacao(prep, op, nome);
    revalidatePath("/", "layout");
    return { importados };
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Falha na importação." };
  }
}
