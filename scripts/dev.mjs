// Orquestrador de desenvolvimento (mesmo padrão do PainelLog).
// Roda com `npm run dev`. De forma idempotente (pode rodar quantas vezes quiser):
//   1. Garante que existe um .env.local (copia do .env.example se faltar).
//   2. Cria o banco local caso ainda nao exista.
//   3. Aplica o schema (drizzle-kit push).
//   4. Roda o seed (usuario admin + templates iniciais).
//   5. Sobe o Next.js.
// Use `node scripts/dev.mjs --no-next` para so preparar o banco, sem subir o app.

import { config } from "dotenv";
import { existsSync, copyFileSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import postgres from "postgres";

const NO_NEXT = process.argv.includes("--no-next");

// 1. garante o .env.local -----------------------------------------------------
if (!existsSync(".env.local")) {
  if (existsSync(".env.example")) {
    copyFileSync(".env.example", ".env.local");
    console.log("[!] .env.local nao existia: criei a partir de .env.example.");
    console.log("    Ajuste a senha do Postgres em DATABASE_URL se precisar e rode de novo.");
  } else {
    console.error("[x] Nao encontrei .env.local nem .env.example.");
    process.exit(1);
  }
}

config({ path: ".env.local" });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("[x] DATABASE_URL nao esta definido em .env.local.");
  process.exit(1);
}

const isLocal = /@(localhost|127\.0\.0\.1)/.test(url);

// 2. cria o banco se nao existir (apenas em ambiente local) --------------------
if (isLocal) {
  await ensureDatabase(url);
} else {
  console.log("[i] DATABASE_URL nao e local; pulei a criacao automatica do banco.");
}

// 3. aplica o schema ----------------------------------------------------------
console.log("\n>> Aplicando schema (drizzle-kit push)...");
run("npx", ["drizzle-kit", "push"]);

// 4. seed ---------------------------------------------------------------------
console.log("\n>> Rodando seed...");
run("npx", ["tsx", "--env-file=.env.local", "scripts/seed.ts"]);

// 5. sobe o Next --------------------------------------------------------------
if (NO_NEXT) {
  console.log("\n[ok] Banco pronto. (--no-next: nao vou subir o Next.)");
  process.exit(0);
}

// porta 3001 para poder rodar junto com o PainelLog (3000)
console.log("\n>> Subindo Next.js (http://localhost:3001)...\n");
const dev = spawn("npx", ["next", "dev", "-p", "3001"], { stdio: "inherit", shell: true });
dev.on("exit", (code) => process.exit(code ?? 0));

// helpers ---------------------------------------------------------------------
async function ensureDatabase(connectionUrl) {
  const u = new URL(connectionUrl);
  const dbName = decodeURIComponent(u.pathname.slice(1));
  if (!dbName) {
    console.error("[x] DATABASE_URL nao tem nome de banco.");
    process.exit(1);
  }

  // conecta no banco administrativo "postgres" para checar/criar o banco do app
  const adminUrl = new URL(connectionUrl);
  adminUrl.pathname = "/postgres";

  const sql = postgres(adminUrl.toString(), { max: 1, ssl: false });
  try {
    const rows = await sql`SELECT 1 FROM pg_database WHERE datname = ${dbName}`;
    if (rows.length === 0) {
      // nome do banco nao pode ser parametrizado; vem da nossa propria config
      await sql.unsafe(`CREATE DATABASE "${dbName}"`);
      console.log(`[ok] Banco "${dbName}" criado.`);
    } else {
      console.log(`[ok] Banco "${dbName}" ja existe.`);
    }
  } catch (err) {
    console.error(`[x] Nao consegui criar/verificar o banco "${dbName}": ${err.message}`);
    console.error("    Confira se o Postgres esta rodando e se a senha no .env.local esta certa.");
    process.exit(1);
  } finally {
    await sql.end();
  }
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: true });
  if (r.status !== 0) {
    console.error(`\n[x] Falhou: ${cmd} ${args.join(" ")}`);
    process.exit(r.status ?? 1);
  }
}
