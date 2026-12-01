import Link from "next/link";
import { redirect } from "next/navigation";
import { and, count, eq, lte } from "drizzle-orm";
import { exigirSessao, encerrarSessao } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { hojeISO } from "@/lib/format";
import Nav from "./Nav";

// Todas as telas autenticadas leem o banco e dependem do cookie de sessão:
// nunca pré-renderizar no build (evita consultar o banco durante o `next build`).
export const dynamic = "force-dynamic";

async function sair() {
  "use server";
  await encerrarSessao();
  redirect("/login");
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sessao = await exigirSessao();

  // lembretes vencidos + de hoje -> bolinha na aba Agenda
  const [{ n: pendentes }] = await db
    .select({ n: count() })
    .from(schema.lembrete)
    .where(and(eq(schema.lembrete.concluido, false), lte(schema.lembrete.data, hojeISO())));

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <Link href="/dashboard" className="logo-wrap" title="Ir para o início">
            <span className="logo">
              Painel<b>Lead</b>
            </span>
            <span className="logo-tag">Gestão de Leads</span>
          </Link>
          <Nav agendaPendentes={pendentes} />
          <div className="topbar-right">
            <Link href="/perfil" className="user-chip" title="Meu perfil">
              <span className="user-avatar">{(sessao.nome ?? "?").trim().charAt(0).toUpperCase()}</span>
              {sessao.nome}
            </Link>
            <form action={sair}>
              <button className="btn-ghost" type="submit">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="container" style={{ paddingBottom: 48 }}>
        {children}
      </main>
    </>
  );
}
