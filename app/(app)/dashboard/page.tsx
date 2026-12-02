import Link from "next/link";
import { fone, tempoRelativo } from "@/lib/format";
import { FUNIL, linkWhatsApp, STATUS_LABEL, TIPO_DOT, TIPO_LABEL } from "@/lib/leads";
import { dashboard } from "@/lib/queries";
import NovoLead from "../leads/NovoLead";
import { Retorno } from "../ui";
import LinkWhatsApp from "../LinkWhatsApp";

export default async function DashboardPage() {
  const d = await dashboard();
  const maxFunil = Math.max(1, ...FUNIL.map((s) => d.status[s] ?? 0));
  const pct = (n: number) => (d.total ? Math.round((n / d.total) * 100) : 0);

  return (
    <>
      <div className="page-head">
        <h2>Dashboard</h2>
        <div className="page-actions">
          <Link href="/leads" className="btn-outline">
            Ver leads
          </Link>
          <NovoLead />
        </div>
      </div>

      <div className="kpi-row k7">
        <div className="kpi">
          <Link href="/leads">
            <small>Leads ativos</small>
            <strong>{d.ativos}</strong>
          </Link>
        </div>
        <div className="kpi k-danger">
          <Link href="/quentes">
            <small>Quentes / negociando</small>
            <strong>{d.quentes}</strong>
          </Link>
        </div>
        <div className="kpi k-orange">
          <Link href="/agenda">
            <small>Retornos hoje</small>
            <strong>{d.retornosHoje}</strong>
          </Link>
        </div>
        <div className="kpi k-warn">
          <Link href="/agenda">
            <small>Atrasados</small>
            <strong>{d.atrasados}</strong>
          </Link>
        </div>
        <div className="kpi k-purple">
          <small title="Em contato, quentes ou negociando sem contato há mais de 7 dias">Esfriando (+7 dias)</small>
          <strong>{d.esfriando}</strong>
        </div>
        <div className="kpi k-ok">
          <small>Ganhos no mês</small>
          <strong>{d.ganhosMes}</strong>
        </div>
        <div className="kpi">
          <small title="Ganhos ÷ leads com quem houve conversa (fora 'Novo' e 'Infrutífero')">Conversão</small>
          <strong>{d.conversao}%</strong>
        </div>
      </div>

      <div className="cols-2">
        <div className="stack">
          <div className="card">
            <div className="sec-title">
              <h3>Retornos para hoje e atrasados</h3>
              <Link href="/agenda" className="btn-ghost">
                Abrir agenda →
              </Link>
            </div>
            {d.proximos.length === 0 ? (
              <div className="empty">Nada pendente para hoje. 🎉</div>
            ) : (
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Quando</th>
                    <th>Empresa</th>
                    <th>Motivo</th>
                    <th>WhatsApp</th>
                  </tr>
                </thead>
                <tbody>
                  {d.proximos.map((p) => {
                    const wa = linkWhatsApp(p.whatsapp);
                    return (
                      <tr key={p.id}>
                        <td>
                          <Retorno data={p.data} />
                        </td>
                        <td>
                          <Link href={`/leads/${p.leadId}`} className="strong-navy">
                            {p.nome}
                          </Link>
                          <div className="muted">{p.contato ?? "contato a definir"}</div>
                        </td>
                        <td>{p.motivo}</td>
                        <td className="nowrap">
                          {wa ? (
                            <LinkWhatsApp numero={p.whatsapp} className="in" style={{ fontWeight: 700 }}>
                              {fone(p.whatsapp)}
                            </LinkWhatsApp>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="card">
            <div className="sec-title">
              <h3>Atividade recente</h3>
            </div>
            {d.atividade.length === 0 ? (
              <div className="empty">Nenhum contato registrado ainda. Abra um lead e registre a primeira conversa.</div>
            ) : (
              <ul className="timeline">
                {d.atividade.map((a) => (
                  <li key={a.id} className="tl-item">
                    <span className={`tl-dot ${TIPO_DOT[a.tipo] ?? ""}`} />
                    <div className="tl-head">
                      <Link href={`/leads/${a.leadId}`}>
                        <b>{a.nome}</b>
                      </Link>
                      <span className="tl-time">
                        {TIPO_LABEL[a.tipo]} · {tempoRelativo(a.criadoEm)}
                      </span>
                    </div>
                    <div className="tl-body">{a.descricao.length > 160 ? a.descricao.slice(0, 160) + "…" : a.descricao}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="sec-title">
              <h3>Funil de leads</h3>
              <Link href="/leads?view=kanban" className="btn-ghost">
                Kanban →
              </Link>
            </div>
            <div className="funnel">
              {FUNIL.map((s) => {
                const n = d.status[s] ?? 0;
                return (
                  <Link key={s} href={`/leads?status=${s}`} className="funnel-row">
                    <span className="lbl">{STATUS_LABEL[s]}</span>
                    <div className="funnel-track">
                      <div className="funnel-bar" style={{ width: `${Math.max(6, (n / maxFunil) * 100)}%` }}>
                        {n}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <p className="muted" style={{ marginBottom: 0 }}>
              Encerrados: <Link href="/leads?status=perdido">{d.status.perdido ?? 0} perdidos</Link> ·{" "}
              <Link href="/leads?status=infrutifero">{d.status.infrutifero ?? 0} infrutíferos</Link>
            </p>
          </div>

          <div className="card">
            <div className="sec-title">
              <h3>Base de leads</h3>
              <span className="muted">{d.total} no total</span>
            </div>
            {[
              ["Com dados da Receita", d.base.comReceita, "/leads?cadastro=receita"],
              ["Com WhatsApp", d.base.comWhats, null],
              ["Com e-mail", d.base.comEmail, null],
            ].map(([rotulo, n, href]) => (
              <div key={rotulo as string} className="meter-row">
                {href ? <Link href={href as string}>{rotulo}</Link> : rotulo}: <b>{n as number}</b> ({pct(n as number)}%)
                <div className="meter">
                  <span style={{ width: `${pct(n as number)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
