import type { Config } from "drizzle-kit";
import { config } from "dotenv";

config({ path: ".env.local" });

/**
 * drizzle-kit (criar/alterar tabelas) usa o modo Session do pooler do Supabase (porta 5432) —
 * se a URL vier com a porta do modo Transaction (6543), troca. Banco remoto exige SSL.
 */
function urlParaSchema(raw: string): string {
  if (!raw || /@(localhost|127\.0\.0\.1)/.test(raw)) return raw;
  const u = new URL(raw);
  if (u.hostname.endsWith(".pooler.supabase.com") && u.port === "6543") u.port = "5432";
  if (!u.searchParams.has("sslmode")) u.searchParams.set("sslmode", "require");
  return u.toString();
}

export default {
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: { url: urlParaSchema(process.env.DATABASE_URL!) },
} satisfies Config;
