import "server-only";
import {
  and,
  or,
  eq,
  ne,
  ilike,
  isNull,
  isNotNull,
  inArray,
  notInArray,
  lt,
  gte,
  desc,
  asc,
  sql,
  count,
  type SQL,
} from "drizzle-orm";
import { db, schema } from "./db";
import { digitos, hojeISO } from "./format";
import { ENCERRADOS, FUNIL, STATUS, type Status } from "./leads";

const { lead, lembrete, interacao } = schema;

export const POR_PAGINA = 50;

// ------------------------------------------------------------------ helpers

/** escapa % e _ para usar texto do usuário dentro de ILIKE */
export function escLike(s: string): string {
  return s.replace(/[\\%_]/g, (m) => "\\" + m);
}

/** próximo lembrete pendente de cada lead */
function proxSub() {
  return db
    .select({
      leadId: lembrete.leadId,
      data: sql<string>`min(${lembrete.data})`.as("prox_data"),
    })
    .from(lembrete)
    .where(eq(lembrete.concluido, false))
    .groupBy(lembrete.leadId)
    .as("prox");
}

const colunasLista = {
  id: lead.id,
  nome: lead.nome,
  razaoSocial: lead.razaoSocial,
  cnpj: lead.cnpj,
  contato: lead.contato,
  email: lead.email,
  telefone: lead.telefone,
  whatsapp: lead.whatsapp,
  cidade: lead.cidade,
  uf: lead.uf,
  porte: lead.porte,
  situacao: lead.situacao,
  status: lead.status,
  potencial: lead.potencial,
  ultimoContatoEm: lead.ultimoContatoEm,
};

// ------------------------------------------------------------------ leads (lista / kanban)

export type FiltrosLead = {
  q?: string;
  status?: string; // "" = ativos (sem encerrados) | "todos" | "encerrados" | um status
  cidade?: string;
  porte?: string;
  cadastro?: string; // "receita" | "basico"
  canal?: string; // "whatsapp" | "email" | "ambos" | "nenhum"
  ordem?: string; // "recentes" | "nome" | "retorno"
};

/** lead fora de perdido/infrutífero */
const ativo = () => notInArray(lead.status, [...ENCERRADOS]);

function condicoes(f: FiltrosLead, comStatus = true): SQL[] {
  const c: SQL[] = [];
  const q = f.q?.trim();
  if (q) {
    const t = `%${escLike(q)}%`;
    const ors: SQL[] = [
      ilike(lead.nome, t),
      ilike(lead.razaoSocial, t),
      ilike(lead.contato, t),
      ilike(lead.email, t),
      ilike(lead.cidade, t),
      ilike(lead.cnpj, t),
    ];
    const d = digitos(q);
    if (d.length >= 4) {
      ors.push(
        sql`regexp_replace(coalesce(${lead.telefone}, '') || ' ' || coalesce(${lead.whatsapp}, '') || ' ' || coalesce(${lead.cnpj}, ''), '[^0-9]', '', 'g') like ${"%" + d + "%"}`,
      );
    }
    c.push(or(...ors)!);
  }
  if (comStatus) {
    if (f.status && (STATUS as readonly string[]).includes(f.status)) c.push(eq(lead.status, f.status as Status));
    else if (f.status === "encerrados") c.push(inArray(lead.status, [...ENCERRADOS]));
    else if (f.status !== "todos") c.push(ativo());
  } else {
    c.push(ativo());
  }
  if (f.canal === "whatsapp") c.push(isNotNull(lead.whatsapp));
  else if (f.canal === "email") c.push(isNotNull(lead.email));
  else if (f.canal === "ambos") c.push(isNotNull(lead.whatsapp), isNotNull(lead.email));
  else if (f.canal === "nenhum") c.push(isNull(lead.whatsapp), isNull(lead.email));
  if (f.cidade === "_sem") c.push(isNull(lead.cidade));
  else if (f.cidade) c.push(eq(lead.cidade, f.cidade));
  if (f.porte === "_sem") c.push(isNull(lead.porte));
  else if (f.porte) c.push(eq(lead.porte, f.porte));
  if (f.cadastro === "receita") c.push(isNotNull(lead.razaoSocial));
  else if (f.cadastro === "basico") c.push(isNull(lead.razaoSocial));
  return c;
}

export async function listarLeads(f: FiltrosLead, pagina: number) {
  const prox = proxSub();
  const where = and(...condicoes(f));
  const ordem =
    f.ordem === "nome"
      ? [asc(lead.nome)]
      : f.ordem === "retorno"
        ? [sql`${prox.data} asc nulls last`, asc(lead.nome)]
        : [sql`${lead.ultimoContatoEm} desc nulls last`, desc(lead.atualizadoEm), asc(lead.nome)];

  const [rows, [{ n }]] = await Promise.all([
    db
      .select({ ...colunasLista, proximo: prox.data })
      .from(lead)
      .leftJoin(prox, eq(prox.leadId, lead.id))
      .where(where)
      .orderBy(...ordem)
      .limit(POR_PAGINA)
      .offset((pagina - 1) * POR_PAGINA),
    db.select({ n: count() }).from(lead).where(where),
  ]);
  return { rows, total: n };
}

export type LeadLista = Awaited<ReturnType<typeof listarLeads>>["rows"][number];

export async function kanban(f: FiltrosLead, porColuna = 30) {
  const base = condicoes(f, false);
  const prox = proxSub();
  const [contagens, ...colunas] = await Promise.all([
    db.select({ status: lead.status, n: count() }).from(lead).where(and(...base)).groupBy(lead.status),
    ...FUNIL.map((s) =>
      db
        .select({ ...colunasLista, proximo: prox.data })
        .from(lead)
        .leftJoin(prox, eq(prox.leadId, lead.id))
        .where(and(...base, eq(lead.status, s)))
        .orderBy(desc(lead.atualizadoEm), asc(lead.nome))
        .limit(porColuna),
    ),
  ]);
  const total = Object.fromEntries(contagens.map((c) => [c.status, c.n])) as Partial<Record<Status, number>>;
  return FUNIL.map((s, i) => ({ status: s, total: total[s] ?? 0, leads: colunas[i] }));
}

export async function opcoesFiltro() {
  const [cidades, portes] = await Promise.all([
    db
      .select({ v: lead.cidade, n: count() })
      .from(lead)
      .where(isNotNull(lead.cidade))
      .groupBy(lead.cidade)
      .orderBy(desc(count()), asc(lead.cidade)),
    db.select({ v: lead.porte, n: count() }).from(lead).where(isNotNull(lead.porte)).groupBy(lead.porte).orderBy(desc(count())),
  ]);
  return {
    cidades: cidades.map((c) => ({ v: c.v!, n: c.n })),
    portes: portes.map((p) => ({ v: p.v!, n: p.n })),
  };
}

// ------------------------------------------------------------------ detalhe

export async function obterLead(id: string) {
  const [l] = await db.select().from(lead).where(eq(lead.id, id)).limit(1);
  if (!l) return null;
  const [hist, lembretes, mesmoCnpj] = await Promise.all([
    db
      .select()
      .from(interacao)
      .where(eq(interacao.leadId, id))
      .orderBy(desc(interacao.ocorridoEm), desc(interacao.criadoEm)),
    db
      .select()
      .from(lembrete)
      .where(and(eq(lembrete.leadId, id), eq(lembrete.concluido, false)))
      .orderBy(asc(lembrete.data)),
    l.cnpj
      ? db
          .select({ id: lead.id, nome: lead.nome, cidade: lead.cidade, status: lead.status })
          .from(lead)
          .where(and(eq(lead.cnpj, l.cnpj), ne(lead.id, id)))
      : Promise.resolve([]),
  ]);
  return { lead: l, historico: hist, lembretes, mesmoCnpj };
}

// ------------------------------------------------------------------ agenda / quentes

export async function agenda() {
  return db
    .select({
      id: lembrete.id,
      data: lembrete.data,
      motivo: lembrete.motivo,
      observacao: lembrete.observacao,
      leadId: lead.id,
      nome: lead.nome,
      contato: lead.contato,
      telefone: lead.telefone,
      whatsapp: lead.whatsapp,
      status: lead.status,
    })
    .from(lembrete)
    .innerJoin(lead, eq(lead.id, lembrete.leadId))
    .where(eq(lembrete.concluido, false))
    .orderBy(asc(lembrete.data), asc(lead.nome));
}

export type ItemAgenda = Awaited<ReturnType<typeof agenda>>[number];

export async function quentes() {
  const prox = proxSub();
  return db
    .select({ ...colunasLista, proximo: prox.data })
    .from(lead)
    .leftJoin(prox, eq(prox.leadId, lead.id))
    .where(inArray(lead.status, ["quente", "negociando"]))
    .orderBy(sql`${prox.data} asc nulls first`, asc(lead.nome));
}

// ------------------------------------------------------------------ dashboard

export async function dashboard() {
  const hoje = hojeISO();
  const inicioMes = `${hoje.slice(0, 7)}-01T00:00:00-03:00`;
  const seteDiasAtras = new Date(Date.now() - 7 * 86400000);
  const n = (w?: SQL) => db.select({ n: count() }).from(lead).where(w).then((r) => r[0].n);
  const nl = (w: SQL) =>
    db
      .select({ n: count() })
      .from(lembrete)
      .where(and(eq(lembrete.concluido, false), w))
      .then((r) => r[0].n);

  const [
    total,
    ativos,
    quentesN,
    ganhosMes,
    ganhosTotal,
    trabalhados,
    esfriando,
    retornosHoje,
    atrasados,
    porStatus,
    comReceita,
    comWhats,
    comEmail,
    proximos,
    atividade,
  ] = await Promise.all([
    n(),
    n(ativo()),
    n(inArray(lead.status, ["quente", "negociando"])),
    n(gte(lead.ganhoEm, new Date(inicioMes))),
    n(eq(lead.status, "ganho")),
    // conversão: só leads com quem houve conversa (fora "novo" e "infrutífero")
    n(notInArray(lead.status, ["novo", "infrutifero"])),
    n(
      and(
        inArray(lead.status, ["em_contato", "quente", "negociando"]),
        or(isNull(lead.ultimoContatoEm), lt(lead.ultimoContatoEm, seteDiasAtras)),
      ),
    ),
    nl(eq(lembrete.data, hoje)),
    nl(lt(lembrete.data, hoje)),
    db.select({ status: lead.status, n: count() }).from(lead).groupBy(lead.status),
    n(isNotNull(lead.razaoSocial)),
    n(isNotNull(lead.whatsapp)),
    n(isNotNull(lead.email)),
    db
      .select({
        id: lembrete.id,
        data: lembrete.data,
        motivo: lembrete.motivo,
        leadId: lead.id,
        nome: lead.nome,
        contato: lead.contato,
        whatsapp: lead.whatsapp,
      })
      .from(lembrete)
      .innerJoin(lead, eq(lead.id, lembrete.leadId))
      .where(and(eq(lembrete.concluido, false), sql`${lembrete.data} <= ${hoje}`))
      .orderBy(asc(lembrete.data), asc(lead.nome))
      .limit(8),
    db
      .select({
        id: interacao.id,
        tipo: interacao.tipo,
        descricao: interacao.descricao,
        criadoEm: interacao.criadoEm,
        leadId: lead.id,
        nome: lead.nome,
      })
      .from(interacao)
      .innerJoin(lead, eq(lead.id, interacao.leadId))
      .where(ne(interacao.tipo, "sistema"))
      .orderBy(desc(interacao.criadoEm))
      .limit(8),
  ]);

  const status = Object.fromEntries(porStatus.map((s) => [s.status, s.n])) as Partial<Record<Status, number>>;
  return {
    total,
    ativos,
    quentes: quentesN,
    ganhosMes,
    conversao: trabalhados ? Math.round((ganhosTotal / trabalhados) * 100) : 0,
    esfriando,
    retornosHoje,
    atrasados,
    status,
    base: { comReceita, comWhats, comEmail },
    proximos,
    atividade,
    hoje,
  };
}
