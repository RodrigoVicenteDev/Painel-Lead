import { diaMes, diffDias, hojeISO } from "@/lib/format";
import AcoesLembrete from "../../AcoesLembrete";

type L = { id: string; data: string; motivo: string; observacao: string | null };

export default function LembretesLead({ lembretes }: { lembretes: L[] }) {
  if (!lembretes.length) return <div className="empty">Nenhum retorno agendado. Agende um para não deixar esfriar.</div>;
  const hoje = hojeISO();

  return (
    <div>
      {lembretes.map((l) => {
        const dm = diaMes(l.data);
        const d = diffDias(hoje, l.data);
        return (
          <div key={l.id} className="agenda-item">
            <div className="agenda-date">
              <div className="d">{dm.d}</div>
              <div className="m">{dm.m}</div>
            </div>
            <div className="agenda-main">
              <b className="strong-navy">{l.motivo}</b>{" "}
              {d < 0 && <span className="badge badge-danger">{-d === 1 ? "ontem" : `${-d} dias atrás`}</span>}
              {d === 0 && <span className="badge badge-alert">hoje</span>}
              {l.observacao && <div className="muted">{l.observacao}</div>}
            </div>
            <AcoesLembrete id={l.id} />
          </div>
        );
      })}
    </div>
  );
}
