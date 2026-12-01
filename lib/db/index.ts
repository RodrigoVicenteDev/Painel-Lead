import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

// Supabase exige SSL; localhost nao. Detecta pelo host da string de conexao.
const isLocal = /@(localhost|127\.0\.0\.1)/.test(connectionString);

// reutiliza a conexao em dev (hot reload) para nao esgotar o pool
const globalForDb = globalThis as unknown as { client?: ReturnType<typeof postgres> };

const client =
  globalForDb.client ??
  postgres(connectionString, {
    max: 10,
    ssl: isLocal ? false : "require",
    // o pooler de transacao do Supabase (porta 6543) nao suporta prepared statements
    prepare: false,
  });
if (process.env.NODE_ENV !== "production") globalForDb.client = client;

export const db = drizzle(client, { schema });
export { schema };
