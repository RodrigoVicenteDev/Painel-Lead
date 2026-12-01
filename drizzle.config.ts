import type { Config } from "drizzle-kit";
import { config } from "dotenv";

config({ path: ".env.local" });

// Banco remoto (Supabase) exige SSL; localhost não.
function urlComSsl(raw: string): string {
  if (!raw || /@(localhost|127\.0\.0\.1)/.test(raw)) return raw;
  const u = new URL(raw);
  if (!u.searchParams.has("sslmode")) u.searchParams.set("sslmode", "require");
  return u.toString();
}

export default {
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: { url: urlComSsl(process.env.DATABASE_URL!) },
} satisfies Config;
