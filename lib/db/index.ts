import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const raw = process.env.DATABASE_URL!;

// Supabase exige SSL; localhost nao. Detecta pelo host da string de conexao.
const isLocal = /@(localhost|127\.0\.0\.1)/.test(raw);

/**
 * No pooler do Supabase o app usa o modo Transaction (porta 6543), nunca o Session (5432):
 * o Session prende uma conexão real por cliente e tem limite baixo (pool_size ~15 no plano
 * pequeno) — com Vercel + dev local abertos ao mesmo tempo estoura ("EMAXCONNSESSION").
 * O Transaction divide poucas conexões reais entre muitos clientes (ideal para serverless).
 * Assim a mesma DATABASE_URL (5432) serve para o app e para o drizzle-kit, que usa 5432.
 */
function urlDoApp(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith(".pooler.supabase.com") && (u.port === "5432" || u.port === "")) {
      u.port = "6543";
      return u.toString();
    }
  } catch {
    // URL inválida: deixa o driver reportar o erro
  }
  return url;
}

// reutiliza a conexao em dev (hot reload) para nao esgotar o pool
const globalForDb = globalThis as unknown as { client?: ReturnType<typeof postgres> };

const client =
  globalForDb.client ??
  postgres(urlDoApp(raw), {
    // serverless (Vercel): poucas conexões por instância; local: um pouco mais
    max: process.env.VERCEL ? 5 : 10,
    // fecha conexões ociosas (antes ficavam abertas para sempre, segurando vagas do pooler)
    idle_timeout: 20,
    connect_timeout: 15,
    ssl: isLocal ? false : "require",
    // o pooler de transacao do Supabase (porta 6543) nao suporta prepared statements
    prepare: false,
  });
if (process.env.NODE_ENV !== "production") globalForDb.client = client;

export const db = drizzle(client, { schema });
export { schema };
