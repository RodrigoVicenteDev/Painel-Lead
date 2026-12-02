import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { ehPoolerSupabase, lerDatabaseUrl } from "./url";

/*
 * Conexão com o banco — histórico das decisões (2026-12-01/02):
 *
 * - Vercel é serverless: instâncias congelam entre acessos e seguram conexões abertas.
 *   No Session pooler do Supabase (porta 5432, ~15 vagas no projeto) isso esgota as vagas
 *   ("EMAXCONNSESSION") e as páginas caem. Por isso o app usa o Transaction pooler (6543),
 *   que aceita centenas de clientes.
 * - O driver postgres.js TRAVA no Transaction pooler quando várias consultas sem parâmetro
 *   ficam na fila da mesma conexão. O driver pg (node-postgres) não tem esse problema
 *   (testado: 1 conexão x 20 consultas, 5 x 100, transações) — por isso usamos pg.
 * - drizzle-kit continua no Session pooler (5432) para alterar o schema (ver drizzle.config.ts).
 */

const cfg = lerDatabaseUrl(process.env.DATABASE_URL!);
// no pooler do Supabase o app sempre usa o modo Transaction (6543)
const porta = ehPoolerSupabase(cfg.host) ? 6543 : cfg.port;

const globalForDb = globalThis as unknown as { pool?: Pool };

const pool =
  globalForDb.pool ??
  new Pool({
    host: cfg.host,
    port: porta,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    // Supabase exige SSL; o certificado do pooler não é de CA pública (mesmo comportamento de sslmode=require)
    ssl: cfg.local ? false : { rejectUnauthorized: false },
    max: cfg.local ? 10 : process.env.VERCEL ? 3 : 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
  });

// conexão ociosa derrubada pelo servidor não pode derrubar o processo
pool.on("error", (err) => console.error("[db] erro em conexão ociosa:", err.message));

// reutiliza o pool em dev (hot reload)
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
export { schema };
