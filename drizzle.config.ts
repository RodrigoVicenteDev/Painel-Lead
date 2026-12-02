import type { Config } from "drizzle-kit";
import { config } from "dotenv";
import { ehPoolerSupabase, lerDatabaseUrl } from "./lib/db/url";

config({ path: ".env.local", quiet: true });

// drizzle-kit (criar/alterar tabelas) usa o modo Session do pooler do Supabase (porta 5432).
const cfg = lerDatabaseUrl(process.env.DATABASE_URL!);

export default {
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    host: cfg.host,
    port: ehPoolerSupabase(cfg.host) ? 5432 : cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    ssl: cfg.local ? false : { rejectUnauthorized: false },
  },
} satisfies Config;
