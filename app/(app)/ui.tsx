// Pedaços de UI sem estado — usados em páginas (servidor) e componentes cliente.
import { dataCurta, diffDias, hojeISO } from "@/lib/format";
import { STATUS_BADGE, STATUS_LABEL, type Status } from "@/lib/leads";

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`badge ${STATUS_BADGE[status]}`}>{STATUS_LABEL[status]}</span>;
}

/** Data do próximo retorno, colorida: atrasado (vermelho), hoje (laranja). */
export function Retorno({ data }: { data: string | null }) {
  if (!data) return <span className="muted">—</span>;
  const d = diffDias(hojeISO(), data);
  if (d < 0) return <span className="badge badge-danger">{dataCurta(data)}</span>;
  if (d === 0) return <span className="badge badge-alert">hoje</span>;
  return <span className="nowrap">{dataCurta(data)}</span>;
}

/** Situação na Receita: só destaca quando não é ATIVA. */
export function Situacao({ situacao }: { situacao: string | null }) {
  if (!situacao) return null;
  return (
    <span className={`badge ${situacao === "ATIVA" ? "badge-ok" : "badge-danger"}`}>
      Receita: {situacao.charAt(0) + situacao.slice(1).toLowerCase()}
    </span>
  );
}
