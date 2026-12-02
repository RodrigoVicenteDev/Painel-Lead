import Link from "next/link";
import { brl, fone, tempoRelativo } from "@/lib/format";
import { linkWhatsApp } from "@/lib/leads";
import { quentes } from "@/lib/queries";
import TrClick from "../TrClick";
import { Retorno, StatusBadge } from "../ui";
import LinkWhatsApp from "../LinkWhatsApp";

export default async function QuentesPage() {
  const rows = await quentes();
  const semRetorno = rows.filter((r) => !r.proximo).length;
  const potencial = rows.reduce((s, r) => s + (r.potencial ? Number(r.potencial) : 0), 0);

  return (
    <>
      <div className="page-head">
        <h2>Leads quentes</h2>
        <Link href="/leads?view=kanban" className="btn-outline">
          Ver funil (Kanban)
        </Link>
      </div>

      <div className="kpi-row">
        <div className="kpi k-danger">
          <small>Quentes</small>
          <strong>{rows.filter((r) => r.status === "quente").length}</strong>
        </div>
        <div className="kpi k-warn">
          <small>Negociando</small>
          <strong>{rows.filter((r) => r.status === "negociando").length}</strong>
        </div>
        <div className={`kpi ${semRetorno ? "k-orange" : "k-ok"}`}>
          <small>Sem retorno agendado</small>
          <strong>{semRetorno}</strong>
        </div>
        <div className="kpi k-ok">
          <small>Potencial somado</small>
          <strong>{brl(potencial)}/mês</strong>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Contato</th>
                <th>Etapa</th>
                <th>Próx. retorno</th>
                <th>Último contato</th>
                <th className="r">Potencial</th>
                <th>WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => {
                const wa = linkWhatsApp(l.whatsapp);
                return (
                  <TrClick key={l.id} href={`/leads/${l.id}`}>
                    <td>
                      <Link href={`/leads/${l.id}`}>
                        <b>{l.nome}</b>
                      </Link>
                      <div className="muted">{l.cidade ?? ""}</div>
                    </td>
                    <td>{l.contato ?? <span className="muted">a definir</span>}</td>
                    <td>
                      <StatusBadge status={l.status} />
                    </td>
                    <td>{l.proximo ? <Retorno data={l.proximo} /> : <span className="badge badge-warn">sem retorno</span>}</td>
                    <td className="nowrap muted">{tempoRelativo(l.ultimoContatoEm)}</td>
                    <td className="r num">{l.potencial ? brl(l.potencial) : <span className="muted">—</span>}</td>
                    <td className="nowrap">
                      {wa ? (
                        <LinkWhatsApp numero={l.whatsapp} className="in" style={{ fontWeight: 700 }}>
                          {fone(l.whatsapp)}
                        </LinkWhatsApp>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  </TrClick>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && (
            <div className="empty">
              Nenhum lead quente ainda. Quando um contato mostrar interesse, mude a etapa dele para <b>Quente</b> no detalhe do lead ou
              arrastando no Kanban.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
