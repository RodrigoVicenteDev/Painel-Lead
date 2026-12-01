import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

// Supabase exige SSL; localhost nao. Detecta pelo host da string de conexao.
const isLocal = /@(localhost|127\.0\.0\.1)/.test(connectionString);

/*
 * Supabase: usar o Session pooler (porta 5432), NÃO o Transaction pooler (6543).
 * Testado em 2026-12-01: postgres.js + Transaction pooler TRAVA quando várias consultas
 * sem parâmetro (ex.: count() sem filtro) ficam na fila da mesma conexão — o dashboard
 * fica pendurado para sempre. No Session pooler e no Postgres local isso não acontece.
 *
 * O Session pooler tem poucas vagas (pool_size ~15 no projeto inteiro). Para não estourar
 * ("EMAXCONNSESSION"): poucas conexões por processo e conexões ociosas fechadas logo.
 */
const remoto = !isLocal;

// reutiliza a conexao em dev (hot reload) para nao esgotar o pool
const globalForDb = globalThis as unknown as { client?: ReturnType<typeof postgres> };

const client =
  globalForDb.client ??
  postgres(connectionString, {
    // banco remoto: 3 conexões por processo (Vercel ou dev) bastam — as consultas enfileiram
    max: remoto ? 3 : 10,
    // fecha conexões ociosas após 20 s (antes ficavam abertas para sempre, ocupando vagas)
    idle_timeout: 20,
    // recicla conexões longas (instâncias serverless podem viver bastante)
    max_lifetime: 60 * 30,
    connect_timeout: 15,
    ssl: remoto ? "require" : false,
    // poolers do Supabase não suportam prepared statements nomeados
    prepare: false,
  });
if (process.env.NODE_ENV !== "production") globalForDb.client = client;

export const db = drizzle(client, { schema });
export { schema };
