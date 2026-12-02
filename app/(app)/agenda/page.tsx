import Link from "next/link";
import { addDias, diaMes, diffDias, fone, hojeISO } from "@/lib/format";
import { linkWhatsApp } from "@/lib/leads";
import { agenda, type ItemAgenda } from "@/lib/queries";
import AcoesLembrete from "../AcoesLembrete";
import NovoLembrete from "../NovoLembrete";
import LinkWhatsApp from "../LinkWhatsApp";

export default async function AgendaPage() {
  const itens = await agenda();
  const hoje = hojeISO();
  const semana = addDias(hoje, 7);

  const grupos: { titulo: string; classe?: string; itens: ItemAgenda[] }[] = [
    { titulo: "Atrasados", classe: "h-danger", itens: itens.filter((i) => i.data < hoje) },
    { titulo: "Hoje", classe: "h-orange", itens: itens.filter((i) => i.data === hoje) },
    { titulo: "Próximos 7 dias", itens: itens.filter((i) => i.data > hoje && i.data <= semana) },
    { titulo: "Mais adiante", itens: itens.filter((i) => i.data > semana) },
  ];

  return (
    <>
      <div className="page-head">
        <h2>Agenda</h2>
        <NovoLembrete rotulo="+ Novo lembrete" classe="btn" />
      </div>

      {itens.length === 0 ? (
        <div className="card">
          <div className="empty">
            Nenhum retorno agendado. Abra um lead e use <b>+ Lembrete</b>, ou registre um contato já com a data de retorno.
          </div>
        </div>
      ) : (
        <div className="card">
          {grupos
            .filter((g) => g.itens.length)
            .map((g) => (
              <div key={g.titulo} className="agenda-group">
                <div className="sec-title" style={{ marginBottom: 4 }}>
                  <h3 className={g.classe}>
                    {g.titulo} ({g.itens.length})
                  </h3>
                </div>
                {g.itens.map((i) => (
                  <Item key={i.id} i={i} hoje={hoje} />
                ))}
              </div>
            ))}
        </div>
      )}
    </>
  );
}

function Item({ i, hoje }: { i: ItemAgenda; hoje: string }) {
  const dm = diaMes(i.data);
  const atraso = diffDias(i.data, hoje);
  const wa = linkWhatsApp(i.whatsapp);
  return (
    <div className="agenda-item">
      <div className="agenda-date">
        <div className="d">{dm.d}</div>
        <div className="m">{dm.m}</div>
      </div>
      <div className="agenda-main">
        <Link href={`/leads/${i.leadId}`}>
          <b>{i.nome}</b>
        </Link>{" "}
        · {i.motivo}
        {atraso > 0 && (
          <span className={`badge ${atraso > 2 ? "badge-danger" : "badge-warn"}`} style={{ marginLeft: 6 }}>
            {atraso === 1 ? "ontem" : `${atraso} dias atrás`}
          </span>
        )}
        <div className="muted">
          {[i.contato ?? "contato a definir", i.observacao].filter(Boolean).join(" · ")}
          {wa && (
            <>
              {" · "}
              <LinkWhatsApp numero={i.whatsapp} className="in" style={{ fontWeight: 700 }}>
                WhatsApp {fone(i.whatsapp)}
              </LinkWhatsApp>
            </>
          )}
          {!wa && i.telefone && ` · ${i.telefone}`}
        </div>
      </div>
      <AcoesLembrete id={i.id} />
    </div>
  );
}
