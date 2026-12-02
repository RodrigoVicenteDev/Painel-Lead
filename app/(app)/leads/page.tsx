import Link from "next/link";
import { fone, tempoRelativo } from "@/lib/format";
import { kanban, listarLeads, opcoesFiltro, POR_PAGINA, type FiltrosLead } from "@/lib/queries";
import TrClick from "../TrClick";
import { Retorno, StatusBadge } from "../ui";
import Filtros from "./Filtros";
import Kanban from "./Kanban";
import LembrarFiltros from "./LembrarFiltros";
import NovoLead from "./NovoLead";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function LeadsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const p = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const f: FiltrosLead = {
    q: p("q"),
    status: p("status"),
    cidade: p("cidade"),
    porte: p("porte"),
    cadastro: p("cadastro"),
    canal: p("canal"),
    ordem: p("ordem"),
  };
  const view = p("view") === "kanban" ? "kanban" : "lista";
  const pagina = Math.max(1, parseInt(p("pagina")) || 1);

  // query string dos filtros (sem view/pagina) para montar links
  const qs = (extra: Record<string, string>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...extra })) if (v) u.set(k, v);
    return u.toString();
  };

  const opcoes = await opcoesFiltro();
  // estado atual da lista (filtros + modo + página), lembrado para o "Voltar para Leads"
  const estadoAtual = qs({ view: view === "kanban" ? "kanban" : "", pagina: pagina > 1 ? String(pagina) : "" });

  return (
    <>
      <LembrarFiltros qs={estadoAtual ? `?${estadoAtual}` : ""} />
      <div className="page-head">
        <h2>Leads</h2>
        <div className="page-actions">
          <Link href="/leads/importar" className="btn-outline">
            Importar planilha
          </Link>
          <NovoLead />
        </div>
      </div>

      <div className="filters-bar">
        <Filtros valores={f as Record<string, string>} cidades={opcoes.cidades} portes={opcoes.portes} view={view} />
        <div className="seg" style={{ flexShrink: 0 }}>
          <Link href={`/leads?${qs({})}`} className={view === "lista" ? "on" : ""}>
            Lista
          </Link>
          <Link href={`/leads?${qs({ view: "kanban", status: "", ordem: "" })}`} className={view === "kanban" ? "on" : ""}>
            Kanban
          </Link>
        </div>
      </div>

      {view === "kanban" ? (
        <Kanban colunas={await kanban(f)} filtrosQS={qs({ status: "", ordem: "" })} />
      ) : (
        <Lista f={f} pagina={pagina} qs={qs} />
      )}
    </>
  );
}

async function Lista({ f, pagina, qs }: { f: FiltrosLead; pagina: number; qs: (e: Record<string, string>) => string }) {
  const { rows, total } = await listarLeads(f, pagina);
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <div className="card" style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Empresa</th>
              <th>Contato</th>
              <th>Cidade/UF</th>
              <th>WhatsApp / Telefone</th>
              <th>Etapa</th>
              <th>Próx. retorno</th>
              <th>Último contato</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <TrClick key={l.id} href={`/leads/${l.id}`}>
                <td>
                  <Link href={`/leads/${l.id}`}>
                    <b>{l.nome}</b>
                  </Link>
                  <div className="muted">{l.razaoSocial ?? (l.cnpj ? `CNPJ ${l.cnpj}` : "cadastro básico")}</div>
                </td>
                <td>{l.contato ?? <span className="muted">a definir</span>}</td>
                <td className="nowrap">{l.cidade ? `${l.cidade}${l.uf ? "/" + l.uf : ""}` : <span className="muted">—</span>}</td>
                <td className="nowrap">
                  {l.whatsapp ? (
                    <span title="WhatsApp">{fone(l.whatsapp)}</span>
                  ) : l.telefone ? (
                    <span className="muted" title="Telefone">
                      {fone(l.telefone.split(/\s(?=\()/)[0])}
                    </span>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td>
                  <StatusBadge status={l.status} />
                </td>
                <td>
                  <Retorno data={l.proximo} />
                </td>
                <td className="nowrap muted">{tempoRelativo(l.ultimoContatoEm)}</td>
              </TrClick>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="empty">Nenhum lead encontrado com esses filtros.</div>}
      </div>
      <div className="pager">
        <span>
          {total} lead{total === 1 ? "" : "s"} · página {pagina} de {paginas}
        </span>
        <div className="page-actions">
          {pagina > 1 ? <Link href={`/leads?${qs({ pagina: String(pagina - 1) })}`}>← Anterior</Link> : <span className="off">← Anterior</span>}
          {pagina < paginas ? <Link href={`/leads?${qs({ pagina: String(pagina + 1) })}`}>Próxima →</Link> : <span className="off">Próxima →</span>}
        </div>
      </div>
    </div>
  );
}
