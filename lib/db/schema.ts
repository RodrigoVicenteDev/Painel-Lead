import {
  pgTable,
  uuid,
  text,
  boolean,
  date,
  numeric,
  integer,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";

// Etapas do funil. Encerrados (saem das listas, mantêm histórico, podem ser reabertos):
//   "perdido"     = falei com a empresa e disseram não
//   "infrutifero" = não consegui contato (telefone errado, ninguém atende, sem contatos reais…)
export const leadStatusEnum = pgEnum("lead_status", [
  "novo",
  "em_contato",
  "quente",
  "negociando",
  "ganho",
  "perdido",
  "infrutifero",
]);

export const interacaoTipoEnum = pgEnum("interacao_tipo", [
  "whatsapp",
  "ligacao",
  "email",
  "reuniao",
  "nota",
  "alteracao", // gerada automaticamente ao mudar contato/e-mail/telefone
  "status", // gerada automaticamente ao mudar a etapa do funil
  "sistema", // criação/importação
]);

export const canalEnum = pgEnum("canal", ["whatsapp", "email"]);

export const usuario = pgTable("usuario", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  senhaHash: text("senha_hash").notNull(),
  nome: text("nome").notNull(),
  ativo: boolean("ativo").notNull().default(true),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const lead = pgTable(
  "lead",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // --- identificação (planilha: Nome / Razao Social / CNPJ / IE)
    nome: text("nome").notNull(), // nome fantasia
    razaoSocial: text("razao_social"),
    cnpj: text("cnpj"), // NÃO é único: a planilha tem o mesmo CNPJ em mais de uma linha
    ie: text("ie"),

    // --- pessoa de contato (não vem na planilha; preenchido à mão)
    contato: text("contato"),
    cargo: text("cargo"),

    // --- canais
    email: text("email"),
    telefone: text("telefone"), // pode conter mais de um número
    whatsapp: text("whatsapp"),
    site: text("site"),

    // --- endereço
    logradouro: text("logradouro"),
    numero: text("numero"),
    bairro: text("bairro"),
    cidade: text("cidade"),
    uf: text("uf"),
    cep: text("cep"),
    enderecoCompleto: text("endereco_completo"),

    // --- enriquecimento Receita
    porte: text("porte"),
    capitalSocial: numeric("capital_social", { precision: 16, scale: 2 }),
    situacao: text("situacao"),
    dataAbertura: date("data_abertura"),
    cnae: text("cnae"),
    qtdSocios: integer("qtd_socios"),

    // --- origem
    origem: text("origem"), // ex.: "Planilha Transvias SP" / "Manual"
    perfilUrl: text("perfil_url").unique(), // link Transvias: chave de deduplicação da importação

    // --- gestão
    status: leadStatusEnum("status").notNull().default("novo"),
    potencial: numeric("potencial", { precision: 12, scale: 2 }), // valor estimado/mês
    observacoes: text("observacoes"),
    // encerramento (perdido OU infrutífero): motivo e data
    motivoPerda: text("motivo_perda"),
    perdidoEm: timestamp("perdido_em", { withTimezone: true }),
    ganhoEm: timestamp("ganho_em", { withTimezone: true }),
    ultimoContatoEm: timestamp("ultimo_contato_em", { withTimezone: true }),

    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("lead_status_idx").on(t.status),
    index("lead_cidade_idx").on(t.cidade),
    index("lead_cnpj_idx").on(t.cnpj),
  ],
).enableRLS();

// Histórico de tratamento: só cresce (append-only)
export const interacao = pgTable(
  "interacao",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => lead.id, { onDelete: "cascade" }),
    tipo: interacaoTipoEnum("tipo").notNull(),
    descricao: text("descricao").notNull(),
    // quando o contato aconteceu (pode ser retroativo); criadoEm = quando foi registrado
    ocorridoEm: timestamp("ocorrido_em", { withTimezone: true }).notNull().defaultNow(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("interacao_lead_idx").on(t.leadId, t.ocorridoEm)],
).enableRLS();

// Agenda: lembretes de retorno / cobrança
export const lembrete = pgTable(
  "lembrete",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => lead.id, { onDelete: "cascade" }),
    data: date("data").notNull(),
    motivo: text("motivo").notNull(),
    observacao: text("observacao"),
    concluido: boolean("concluido").notNull().default(false),
    concluidoEm: timestamp("concluido_em", { withTimezone: true }),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("lembrete_pendente_idx").on(t.concluido, t.data),
    index("lembrete_lead_idx").on(t.leadId),
  ],
).enableRLS();

export const template = pgTable("template", {
  id: uuid("id").primaryKey().defaultRandom(),
  titulo: text("titulo").notNull(),
  canal: canalEnum("canal").notNull(),
  assunto: text("assunto"), // só e-mail
  conteudo: text("conteudo").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export const link = pgTable("link", {
  id: uuid("id").primaryKey().defaultRandom(),
  titulo: text("titulo").notNull(),
  url: text("url").notNull(),
  categoria: text("categoria").notNull().default("Geral"),
  descricao: text("descricao"),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS();

export type Lead = typeof lead.$inferSelect;
export type Interacao = typeof interacao.$inferSelect;
export type Lembrete = typeof lembrete.$inferSelect;
export type Template = typeof template.$inferSelect;
export type Link = typeof link.$inferSelect;
export type LeadStatus = (typeof leadStatusEnum.enumValues)[number];
export type InteracaoTipo = (typeof interacaoTipoEnum.enumValues)[number];
