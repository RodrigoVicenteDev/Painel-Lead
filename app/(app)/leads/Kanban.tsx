"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { STATUS_LABEL, type Status } from "@/lib/leads";
import { Retorno } from "../ui";
import { mudarStatus } from "./actions";

type Card = { id: string; nome: string; cidade: string | null; uf: string | null; contato: string | null; proximo: string | null };
type Coluna = { status: Status; total: number; leads: Card[] };

export default function Kanban({ colunas, filtrosQS }: { colunas: Coluna[]; filtrosQS: string }) {
  const [cols, setCols] = useState(colunas);
  const [arrastando, setArrastando] = useState<{ id: string; de: Status } | null>(null);
  const [alvo, setAlvo] = useState<Status | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => setCols(colunas), [colunas]);

  function soltar(para: Status) {
    setAlvo(null);
    if (!arrastando || arrastando.de === para) return;
    const { id, de } = arrastando;
    setArrastando(null);
    // otimista: move o card na tela antes da resposta do servidor
    setCols((cs) => {
      const card = cs.find((c) => c.status === de)?.leads.find((l) => l.id === id);
      if (!card) return cs;
      return cs.map((c) =>
        c.status === de
          ? { ...c, total: c.total - 1, leads: c.leads.filter((l) => l.id !== id) }
          : c.status === para
            ? { ...c, total: c.total + 1, leads: [card, ...c.leads] }
            : c,
      );
    });
    startTransition(async () => {
      const r = await mudarStatus(id, para);
      if (r?.erro) {
        setErro(r.erro);
        setCols(colunas);
      }
    });
  }

  return (
    <>
      {erro && <div className="note note-danger" style={{ marginBottom: 10 }}>{erro}</div>}
      <div className="kanban">
        {cols.map((c) => (
          <div
            key={c.status}
            className={`kan-col${alvo === c.status ? " drop" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              if (alvo !== c.status) setAlvo(c.status);
            }}
            onDragLeave={() => setAlvo((a) => (a === c.status ? null : a))}
            onDrop={(e) => {
              e.preventDefault();
              soltar(c.status);
            }}
          >
            <h4>
              {STATUS_LABEL[c.status]} <span>{c.total}</span>
            </h4>
            {c.leads.map((l) => (
              <Link
                key={l.id}
                href={`/leads/${l.id}`}
                className={`kan-card${arrastando?.id === l.id ? " dragging" : ""}`}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  setArrastando({ id: l.id, de: c.status });
                }}
                onDragEnd={() => {
                  setArrastando(null);
                  setAlvo(null);
                }}
              >
                <b>{l.nome}</b>
                <div className="meta">
                  {[l.cidade && `${l.cidade}${l.uf ? "/" + l.uf : ""}`, l.contato].filter(Boolean).join(" · ") || "—"}
                </div>
                {l.proximo && (
                  <div className="meta">
                    Retorno: <Retorno data={l.proximo} />
                  </div>
                )}
              </Link>
            ))}
            {c.total > c.leads.length && (
              <Link className="kan-more" href={`/leads?status=${c.status}${filtrosQS ? "&" + filtrosQS : ""}`}>
                + {c.total - c.leads.length} na lista
              </Link>
            )}
            {c.total === 0 && <div className="empty">Arraste um lead para cá</div>}
          </div>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 8 }}>
        Arraste os cards entre as colunas para mudar a etapa — a mudança vai para o histórico do lead. Perdidos não aparecem aqui.
      </p>
    </>
  );
}
