import Link from "next/link";
import { notFound } from "next/navigation";
import { asc } from "drizzle-orm";
import { exigirSessao } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { brl, dataBr, dataHora, digitos, fone, tempoRelativo } from "@/lib/format";
import { encerrado, linkEmail, linkWhatsApp, STATUS_LABEL, TIPO_DOT, TIPO_LABEL } from "@/lib/leads";
import { obterLead } from "@/lib/queries";
import NovoLembrete from "../../NovoLembrete";
import { Situacao, StatusBadge } from "../../ui";
import { EncerrarOuReabrir, EtapaSelect } from "./AcoesLead";
import EditarLead from "./EditarLead";
import LembretesLead from "./LembretesLead";
import RegistrarContato from "./RegistrarContato";
import UsarTemplate from "./UsarTemplate";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  const vazio = children === null || children === undefined || children === "";
  return (
    <div className="dado">
      <small>{rotulo}</small>
      <div className={vazio ? "vazio" : ""}>{vazio ? "—" : children}</div>
    </div>
  );
}

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [dados, sessao, templates, links] = await Promise.all([
    obterLead(id),
    exigirSessao(),
    db.select().from(schema.template).orderBy(asc(schema.template.titulo)),
    db.select().from(schema.link).orderBy(asc(schema.link.categoria), asc(schema.link.titulo)),
  ]);
  if (!dados) notFound();
  const { lead: l, historico, lembretes, mesmoCnpj } = dados;
  const fechado = encerrado(l.status);

  const wa = linkWhatsApp(l.whatsapp);
  const primeiroTelefone = l.telefone?.split(/\s(?=\()/)[0] ?? null;
  // só vira link se for http(s) — os dados podem vir de planilha
  const site = l.site ? (/^https?:\/\//i.test(l.site) ? l.site : `https://${l.site.replace(/^[a-z]+:/i, "")}`) : null;
  const perfil = l.perfilUrl && /^https?:\/\//i.test(l.perfilUrl) ? l.perfilUrl : null;
  const temReceita = l.razaoSocial || l.porte || l.situacao || l.cnae || l.capitalSocial || l.dataAbertura;
  const endereco =
    l.enderecoCompleto ??
    (l.logradouro ? [l.logradouro, l.numero, l.bairro, l.cidade && `${l.cidade}${l.uf ? "-" + l.uf : ""}`].filter(Boolean).join(", ") : null);

  return (
    <>
      <div style={{ margin: "18px 0 10px" }}>
        <Link href="/leads" className="btn-ghost">
          ← Voltar para Leads
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="lead-head">
          <div style={{ minWidth: 0 }}>
            <h2>{l.nome}</h2>
            <div className="lead-sub">{[l.razaoSocial, l.cnpj && `CNPJ ${l.cnpj}`].filter(Boolean).join(" · ") || "Cadastro básico (sem dados da Receita)"}</div>
            <div className="pill-row" style={{ marginTop: 8 }}>
              <StatusBadge status={l.status} />
              <Situacao situacao={l.situacao} />
              {l.porte && <span className="chip">Porte: {l.porte.charAt(0) + l.porte.slice(1).toLowerCase()}</span>}
              {l.origem && <span className="chip">Origem: {l.origem}</span>}
              {l.potencial && <span className="chip">Potencial: {brl(l.potencial)}/mês</span>}
              <span className="chip">Último contato: {tempoRelativo(l.ultimoContatoEm)}</span>
            </div>
            <div className="quick-links">
              {wa ? (
                <a className="wa" href={wa} target="_blank" rel="noreferrer">
                  WhatsApp {fone(l.whatsapp)}
                </a>
              ) : (
                <span className="off">sem WhatsApp</span>
              )}
              {primeiroTelefone && <a href={`tel:+55${digitos(primeiroTelefone)}`}>Ligar {fone(primeiroTelefone)}</a>}
              {l.email && <a href={linkEmail(l.email)!}>{l.email}</a>}
              {site && (
                <a href={site} target="_blank" rel="noreferrer">
                  Site
                </a>
              )}
              {perfil && (
                <a href={perfil} target="_blank" rel="noreferrer">
                  Perfil na origem
                </a>
              )}
            </div>
          </div>
          <div className="stack" style={{ alignItems: "flex-end", gap: 10 }}>
            <EtapaSelect leadId={l.id} status={l.status} />
            <div className="page-actions" style={{ justifyContent: "flex-end" }}>
              {!fechado && (
                <UsarTemplate
                  leadId={l.id}
                  whatsapp={l.whatsapp}
                  email={l.email}
                  jaContatado={!!l.ultimoContatoEm}
                  dados={{ contato: l.contato, empresa: l.nome, razao_social: l.razaoSocial, cidade: l.cidade, meu_nome: sessao.nome }}
                  templates={templates}
                  links={links}
                />
              )}
              {!fechado && <NovoLembrete leadId={l.id} />}
              <EncerrarOuReabrir leadId={l.id} status={l.status} nome={l.nome} />
            </div>
          </div>
        </div>
        {fechado && (
          <div className={`note mt-12 ${l.status === "perdido" ? "note-danger" : "note-warn"}`}>
            Encerrado como <b>{STATUS_LABEL[l.status].toLowerCase()}</b> em {dataBr(l.perdidoEm)} — motivo:{" "}
            <b>{l.motivoPerda ?? "não informado"}</b>.
          </div>
        )}
      </div>

      <div className="cols-detail">
        <div className="stack">
          <div className="card">
            <div className="sec-title">
              <h3>Dados do lead</h3>
              <EditarLead lead={l} />
            </div>
            <div className="dados-grid">
              <Dado rotulo="Contato">{l.contato}</Dado>
              <Dado rotulo="Cargo">{l.cargo}</Dado>
              <Dado rotulo="E-mail">{l.email}</Dado>
              <Dado rotulo="WhatsApp">{fone(l.whatsapp)}</Dado>
              <Dado rotulo="Telefone">{l.telefone}</Dado>
              <Dado rotulo="Site">{l.site}</Dado>
              <Dado rotulo="Cidade/UF">{l.cidade ? `${l.cidade}${l.uf ? "/" + l.uf : ""}` : null}</Dado>
              <Dado rotulo="Potencial">{l.potencial ? `${brl(l.potencial)}/mês` : null}</Dado>
            </div>
            <div className="mt-12">
              <Dado rotulo="Observações">{l.observacoes && <span style={{ whiteSpace: "pre-wrap" }}>{l.observacoes}</span>}</Dado>
            </div>
          </div>

          <div className="card">
            <div className="sec-title">
              <h3>Próximos retornos</h3>
              {!fechado && <NovoLembrete leadId={l.id} rotulo="+ Agendar" classe="btn-ghost" />}
            </div>
            <LembretesLead lembretes={lembretes} />
          </div>

          {(temReceita || endereco) && (
            <div className="card">
              <div className="sec-title">
                <h3>Endereço e Receita</h3>
              </div>
              <div className="dados-grid">
                <Dado rotulo="Endereço">{endereco}</Dado>
                <Dado rotulo="CEP">{l.cep}</Dado>
                <Dado rotulo="Porte">{l.porte}</Dado>
                <Dado rotulo="Situação">{l.situacao}</Dado>
                <Dado rotulo="CNAE principal">{l.cnae}</Dado>
                <Dado rotulo="Capital social">{l.capitalSocial ? brl(l.capitalSocial) : null}</Dado>
                <Dado rotulo="Abertura">{l.dataAbertura ? dataBr(l.dataAbertura) : null}</Dado>
                <Dado rotulo="Sócios">{l.qtdSocios}</Dado>
                <Dado rotulo="Inscrição estadual">{l.ie}</Dado>
              </div>
            </div>
          )}

          {mesmoCnpj.length > 0 && (
            <div className="card">
              <div className="sec-title">
                <h3>Mesmo CNPJ</h3>
              </div>
              <p className="muted" style={{ marginTop: 0 }}>
                Outros cadastros com o CNPJ {l.cnpj} — provavelmente a mesma empresa. Evite abordar duas vezes.
              </p>
              {mesmoCnpj.map((o) => (
                <div key={o.id} className="link-item">
                  <div className="link-main">
                    <Link href={`/leads/${o.id}`}>
                      <b>{o.nome}</b>
                    </Link>
                    <div className="muted">{o.cidade ?? "—"}</div>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="sec-title">
            <h3>Histórico de tratamento</h3>
            <span className="muted">{historico.length} registro{historico.length === 1 ? "" : "s"}</span>
          </div>
          {!fechado && <RegistrarContato leadId={l.id} />}
          <ul className="timeline">
            {historico.map((h) => (
              <li key={h.id} className="tl-item">
                <span className={`tl-dot ${TIPO_DOT[h.tipo] ?? ""}`} />
                <div className="tl-head">
                  <b>{TIPO_LABEL[h.tipo] ?? h.tipo}</b>
                  <span className="tl-time">{dataHora(h.ocorridoEm)}</span>
                </div>
                <div className="tl-body">{h.descricao}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
