"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, asc, eq, ilike, notInArray, or, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { exigirSessao } from "@/lib/auth";
import { addDias, hojeISO, parseValorBR } from "@/lib/format";
import { ENCERRADOS, encerrado, STATUS, STATUS_LABEL, TIPOS_CONTATO, type Status } from "@/lib/leads";
import { escLike } from "@/lib/queries";

const { lead, interacao, lembrete } = schema;

export type Resultado = { ok?: boolean; erro?: string } | undefined;

// ------------------------------------------------------------------ helpers

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

function uuid(v: unknown): string {
  const s = String(v ?? "");
  if (!UUID.test(s)) throw new Error("Identificador inválido.");
  return s;
}

function txt(fd: FormData, k: string): string | null {
  const s = String(fd.get(k) ?? "").trim();
  return s === "" ? null : s;
}

function data(v: unknown): string | null {
  const s = String(v ?? "").trim();
  return ISO.test(s) ? s : null;
}

/** "8.000" | "8.000,50" | "R$ 8.000" -> "8000.00" / "8000.50" */
function valor(v: string | null): string | null {
  const n = parseValorBR(v);
  return n === null ? null : n.toFixed(2);
}

function revalidar() {
  revalidatePath("/", "layout");
}

/** Data/hora de um contato: hoje = agora; outro dia = meio-dia (SP) daquele dia. */
function momento(dia: string | null): Date {
  if (!dia || dia === hojeISO()) return new Date();
  return new Date(`${dia}T12:00:00-03:00`);
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Registra contato: atualiza "último contato" e tira o lead de "Novo" no primeiro contato. */
async function aposContato(tx: Tx, leadId: string, quando: Date) {
  const [l] = await tx.select({ status: lead.status }).from(lead).where(eq(lead.id, leadId));
  await tx
    .update(lead)
    .set({
      ultimoContatoEm: sql`greatest(${lead.ultimoContatoEm}, ${quando.toISOString()}::timestamptz)`,
      atualizadoEm: new Date(),
      ...(l?.status === "novo" ? { status: "em_contato" as const } : {}),
    })
    .where(eq(lead.id, leadId));
  if (l?.status === "novo") {
    await tx.insert(interacao).values({
      leadId,
      tipo: "status",
      descricao: "Etapa: Novo → Em contato (automático no primeiro contato).",
    });
  }
}

// ------------------------------------------------------------------ lead

export async function criarLead(_p: Resultado, fd: FormData): Promise<Resultado> {
  await exigirSessao();
  const nome = txt(fd, "nome");
  if (!nome) return { erro: "Informe o nome da empresa." };

  const [novo] = await db
    .insert(lead)
    .values({
      nome,
      razaoSocial: txt(fd, "razaoSocial"),
      cnpj: txt(fd, "cnpj"),
      contato: txt(fd, "contato"),
      cargo: txt(fd, "cargo"),
      email: txt(fd, "email")?.toLowerCase() ?? null,
      telefone: txt(fd, "telefone"),
      whatsapp: txt(fd, "whatsapp"),
      site: txt(fd, "site"),
      cidade: txt(fd, "cidade"),
      uf: txt(fd, "uf")?.toUpperCase() ?? null,
      observacoes: txt(fd, "observacoes"),
      potencial: valor(txt(fd, "potencial")),
      origem: txt(fd, "origem") ?? "Manual",
    })
    .returning({ id: lead.id });

  await db.insert(interacao).values({ leadId: novo.id, tipo: "sistema", descricao: "Lead cadastrado manualmente." });
  revalidar();
  redirect(`/leads/${novo.id}`);
}

const CAMPOS_RASTREADOS = [
  ["contato", "Contato"],
  ["cargo", "Cargo"],
  ["email", "E-mail"],
  ["telefone", "Telefone"],
  ["whatsapp", "WhatsApp"],
] as const;

const OUTROS_CAMPOS = [
  ["nome", "nome"],
  ["razaoSocial", "razão social"],
  ["cnpj", "CNPJ"],
  ["site", "site"],
  ["cidade", "cidade"],
  ["uf", "UF"],
  ["potencial", "potencial"],
  ["observacoes", "observações"],
] as const;

export async function atualizarLead(_p: Resultado, fd: FormData): Promise<Resultado> {
  await exigirSessao();
  const id = uuid(fd.get("id"));
  const nome = txt(fd, "nome");
  if (!nome) return { erro: "O nome da empresa não pode ficar vazio." };

  const novo = {
    nome,
    razaoSocial: txt(fd, "razaoSocial"),
    cnpj: txt(fd, "cnpj"),
    contato: txt(fd, "contato"),
    cargo: txt(fd, "cargo"),
    email: txt(fd, "email")?.toLowerCase() ?? null,
    telefone: txt(fd, "telefone"),
    whatsapp: txt(fd, "whatsapp"),
    site: txt(fd, "site"),
    cidade: txt(fd, "cidade"),
    uf: txt(fd, "uf")?.toUpperCase() ?? null,
    potencial: valor(txt(fd, "potencial")),
    observacoes: txt(fd, "observacoes"),
  };

  await db.transaction(async (tx) => {
    const [atual] = await tx.select().from(lead).where(eq(lead.id, id));
    if (!atual) throw new Error("Lead não encontrado.");

    const linhas: string[] = [];
    for (const [k, rotulo] of CAMPOS_RASTREADOS) {
      const antes = atual[k] ?? null;
      const depois = novo[k];
      if ((antes ?? "") !== (depois ?? "")) linhas.push(`${rotulo}: ${antes ?? "(vazio)"} → ${depois ?? "(vazio)"}`);
    }
    const outros = OUTROS_CAMPOS.filter(([k]) => (atual[k] ?? "") !== (novo[k] ?? "")).map(([, r]) => r);
    if (outros.length) linhas.push(`Também alterado: ${outros.join(", ")}.`);

    await tx
      .update(lead)
      .set({ ...novo, atualizadoEm: new Date() })
      .where(eq(lead.id, id));
    if (linhas.length) await tx.insert(interacao).values({ leadId: id, tipo: "alteracao", descricao: linhas.join("\n") });
  });

  revalidar();
  return { ok: true };
}

export async function mudarStatus(leadId: string, novoStatus: Status): Promise<Resultado> {
  await exigirSessao();
  const id = uuid(leadId);
  // encerrar (perdido/infrutífero) só pelo modal, que exige motivo
  if (!(STATUS as readonly string[]).includes(novoStatus) || encerrado(novoStatus)) {
    return { erro: "Etapa inválida." };
  }
  await db.transaction(async (tx) => {
    const [l] = await tx.select({ status: lead.status, ganhoEm: lead.ganhoEm }).from(lead).where(eq(lead.id, id));
    if (!l || l.status === novoStatus) return;
    await tx
      .update(lead)
      .set({
        status: novoStatus,
        atualizadoEm: new Date(),
        ganhoEm: novoStatus === "ganho" ? new Date() : null,
        ...(encerrado(l.status) ? { motivoPerda: null, perdidoEm: null } : {}),
      })
      .where(eq(lead.id, id));
    await tx.insert(interacao).values({
      leadId: id,
      tipo: "status",
      descricao: `Etapa: ${STATUS_LABEL[l.status]} → ${STATUS_LABEL[novoStatus]}.`,
    });
  });
  revalidar();
  return { ok: true };
}

/** Encerra o lead como "perdido" (disse não) ou "infrutifero" (não consegui contato). */
export async function encerrarLead(_p: Resultado, fd: FormData): Promise<Resultado> {
  await exigirSessao();
  const id = uuid(fd.get("id"));
  const tipo = String(fd.get("tipo") ?? "") as Status;
  if (!encerrado(tipo)) return { erro: "Escolha: perdido ou infrutífero." };
  const motivo = txt(fd, "motivo");
  if (!motivo) return { erro: "Escolha o motivo." };
  const obs = txt(fd, "observacao");

  await db.transaction(async (tx) => {
    const [l] = await tx.select({ status: lead.status }).from(lead).where(eq(lead.id, id));
    if (!l) throw new Error("Lead não encontrado.");
    await tx
      .update(lead)
      .set({ status: tipo, motivoPerda: motivo, perdidoEm: new Date(), ganhoEm: null, atualizadoEm: new Date() })
      .where(eq(lead.id, id));
    const fechados = await tx
      .update(lembrete)
      .set({ concluido: true, concluidoEm: new Date() })
      .where(and(eq(lembrete.leadId, id), eq(lembrete.concluido, false)))
      .returning({ id: lembrete.id });
    await tx.insert(interacao).values({
      leadId: id,
      tipo: "status",
      descricao:
        `Etapa: ${STATUS_LABEL[l.status]} → ${STATUS_LABEL[tipo]}. Motivo: ${motivo}.` +
        (obs ? `\n${obs}` : "") +
        (fechados.length ? `\n${fechados.length} lembrete(s) pendente(s) encerrado(s).` : ""),
    });
  });
  revalidar();
  return { ok: true };
}

export async function reabrirLead(leadId: string): Promise<Resultado> {
  await exigirSessao();
  const id = uuid(leadId);
  await db.transaction(async (tx) => {
    const [l] = await tx.select({ status: lead.status, ultimo: lead.ultimoContatoEm }).from(lead).where(eq(lead.id, id));
    if (!l || !encerrado(l.status)) return;
    // se já houve conversa volta para "em contato"; se nunca houve, para "novo"
    const destino = l.ultimo ? ("em_contato" as const) : ("novo" as const);
    await tx
      .update(lead)
      .set({ status: destino, motivoPerda: null, perdidoEm: null, atualizadoEm: new Date() })
      .where(eq(lead.id, id));
    await tx.insert(interacao).values({
      leadId: id,
      tipo: "status",
      descricao: `Lead reaberto: ${STATUS_LABEL[l.status]} → ${STATUS_LABEL[destino]}.`,
    });
  });
  revalidar();
  return { ok: true };
}

export async function excluirLead(leadId: string): Promise<void> {
  await exigirSessao();
  const id = uuid(leadId);
  await db.delete(lead).where(eq(lead.id, id)); // histórico e lembretes vão junto (cascade)
  revalidar();
  redirect("/leads");
}

// ------------------------------------------------------------------ histórico

const TIPOS_MANUAIS = ["whatsapp", "ligacao", "email", "reuniao", "nota"] as const;

export async function registrarInteracao(_p: Resultado, fd: FormData): Promise<Resultado> {
  await exigirSessao();
  const leadId = uuid(fd.get("leadId"));
  const tipo = String(fd.get("tipo") ?? "") as (typeof TIPOS_MANUAIS)[number];
  if (!TIPOS_MANUAIS.includes(tipo)) return { erro: "Tipo inválido." };
  const descricao = txt(fd, "descricao");
  if (!descricao) return { erro: "Descreva o que aconteceu." };
  const quando = momento(data(fd.get("dia")));
  const retorno = data(fd.get("retorno"));
  const retornoMotivo = txt(fd, "retornoMotivo") ?? "Retornar contato";

  await db.transaction(async (tx) => {
    await tx.insert(interacao).values({ leadId, tipo, descricao, ocorridoEm: quando });
    if ((TIPOS_CONTATO as readonly string[]).includes(tipo)) await aposContato(tx, leadId, quando);
    else await tx.update(lead).set({ atualizadoEm: new Date() }).where(eq(lead.id, leadId));
    if (retorno) await tx.insert(lembrete).values({ leadId, data: retorno, motivo: retornoMotivo });
  });
  revalidar();
  return { ok: true };
}

/** Chamado pelo modal "Usar template" ao abrir o WhatsApp/e-mail ou copiar o texto. */
export async function registrarEnvioTemplate(
  leadId: string,
  canal: "whatsapp" | "email",
  titulo: string,
  texto: string,
  cobrarEmDias: number | null,
): Promise<Resultado> {
  await exigirSessao();
  const id = uuid(leadId);
  if (canal !== "whatsapp" && canal !== "email") return { erro: "Canal inválido." };
  const agora = new Date();
  await db.transaction(async (tx) => {
    await tx.insert(interacao).values({
      leadId: id,
      tipo: canal,
      descricao: `Template "${titulo.slice(0, 120)}" enviado:\n${texto.slice(0, 4000)}`,
      ocorridoEm: agora,
    });
    await aposContato(tx, id, agora);
    if (cobrarEmDias && cobrarEmDias > 0 && cobrarEmDias <= 365) {
      await tx.insert(lembrete).values({ leadId: id, data: addDias(hojeISO(), cobrarEmDias), motivo: "Cobrar resposta" });
    }
  });
  revalidar();
  return { ok: true };
}

// ------------------------------------------------------------------ lembretes

export async function criarLembrete(_p: Resultado, fd: FormData): Promise<Resultado> {
  await exigirSessao();
  const leadId = String(fd.get("leadId") ?? "");
  if (!UUID.test(leadId)) return { erro: "Escolha o lead." };
  const dia = data(fd.get("data"));
  if (!dia) return { erro: "Informe a data." };
  const motivo = txt(fd, "motivo");
  if (!motivo) return { erro: "Informe o motivo." };

  await db.insert(lembrete).values({ leadId, data: dia, motivo, observacao: txt(fd, "observacao") });
  revalidar();
  return { ok: true };
}

export async function concluirLembrete(lembreteId: string): Promise<Resultado> {
  await exigirSessao();
  const id = uuid(lembreteId);
  await db.transaction(async (tx) => {
    const [l] = await tx
      .update(lembrete)
      .set({ concluido: true, concluidoEm: new Date() })
      .where(and(eq(lembrete.id, id), eq(lembrete.concluido, false)))
      .returning();
    if (l) {
      await tx.insert(interacao).values({
        leadId: l.leadId,
        tipo: "nota",
        descricao: `Lembrete concluído: ${l.motivo}${l.observacao ? ` — ${l.observacao}` : ""}.`,
      });
    }
  });
  revalidar();
  return { ok: true };
}

/** Adia a partir de hoje se o lembrete já venceu; senão, a partir da data dele. */
export async function adiarLembrete(lembreteId: string, dias: number): Promise<Resultado> {
  await exigirSessao();
  const id = uuid(lembreteId);
  if (!Number.isInteger(dias) || dias < 1 || dias > 365) return { erro: "Prazo inválido." };
  const [l] = await db.select({ data: lembrete.data }).from(lembrete).where(eq(lembrete.id, id));
  if (!l) return { erro: "Lembrete não encontrado." };
  const hoje = hojeISO();
  const base = l.data < hoje ? hoje : l.data;
  await db.update(lembrete).set({ data: addDias(base, dias) }).where(eq(lembrete.id, id));
  revalidar();
  return { ok: true };
}

export async function excluirLembrete(lembreteId: string): Promise<Resultado> {
  await exigirSessao();
  await db.delete(lembrete).where(eq(lembrete.id, uuid(lembreteId)));
  revalidar();
  return { ok: true };
}

// ------------------------------------------------------------------ busca (seletor de lead)

export async function buscarLeads(q: string) {
  await exigirSessao();
  const termo = q.trim();
  if (termo.length < 2) return [];
  const t = `%${escLike(termo)}%`;
  return db
    .select({ id: lead.id, nome: lead.nome, cidade: lead.cidade, contato: lead.contato })
    .from(lead)
    .where(and(notInArray(lead.status, [...ENCERRADOS]), or(ilike(lead.nome, t), ilike(lead.razaoSocial, t), ilike(lead.cnpj, t))))
    .orderBy(asc(lead.nome))
    .limit(10);
}
