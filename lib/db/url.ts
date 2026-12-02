// Lê a DATABASE_URL de forma tolerante (senha crua com # @ : ou já codificada com %23 etc.)
// e devolve a configuração de conexão. Usado pelo app (lib/db) e pelo drizzle-kit.

export type ConfigBanco = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  local: boolean;
};

export function lerDatabaseUrl(raw: string): ConfigBanco {
  const s = (raw ?? "").trim().replace(/^["']|["']$/g, "");
  // senha = tudo entre o primeiro ":" depois do usuário e o ÚLTIMO "@" (aceita @ # : na senha)
  const m = s.match(/^postgres(?:ql)?:\/\/([^:@/]+)(?::(.*))?@([^@/?#]+?)(?::(\d+))?\/([^?#]*)/);
  if (!m) throw new Error("DATABASE_URL inválida (esperado postgres://usuario:senha@host:porta/banco).");
  const [, user, senhaBruta = "", host, porta, banco] = m;

  let password = senhaBruta;
  if (/%[0-9A-Fa-f]{2}/.test(senhaBruta)) {
    try {
      password = decodeURIComponent(senhaBruta);
    } catch {
      // "%" solto na senha: usa como veio
    }
  }
  const local = host === "localhost" || host === "127.0.0.1";
  return {
    host,
    port: porta ? Number(porta) : 5432,
    user: decodeURIComponent(user),
    password,
    database: decodeURIComponent(banco || "postgres"),
    local,
  };
}

/** Pooler do Supabase? (host *.pooler.supabase.com) */
export function ehPoolerSupabase(host: string): boolean {
  return host.endsWith(".pooler.supabase.com");
}
