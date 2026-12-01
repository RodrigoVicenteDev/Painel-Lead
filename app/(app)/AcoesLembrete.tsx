"use client";

import { useTransition } from "react";
import { adiarLembrete, concluirLembrete, excluirLembrete } from "./leads/actions";

/** Concluir / Adiar / Excluir de um lembrete (agenda e detalhe do lead). */
export default function AcoesLembrete({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="agenda-actions" style={{ opacity: pending ? 0.5 : 1 }}>
      <button className="btn btn-sm" disabled={pending} onClick={() => start(async () => void (await concluirLembrete(id)))}>
        Concluir
      </button>
      <select
        style={{ width: "auto", padding: "4px 8px", fontSize: 13 }}
        value=""
        disabled={pending}
        onChange={(e) => {
          const dias = Number(e.target.value);
          if (dias) start(async () => void (await adiarLembrete(id, dias)));
        }}
        aria-label="Adiar lembrete"
      >
        <option value="">Adiar…</option>
        <option value="1">+1 dia</option>
        <option value="3">+3 dias</option>
        <option value="7">+1 semana</option>
        <option value="30">+1 mês</option>
      </select>
      <button
        className="btn-ghost"
        disabled={pending}
        title="Excluir lembrete"
        aria-label="Excluir lembrete"
        onClick={() => confirm("Excluir este lembrete?") && start(async () => void (await excluirLembrete(id)))}
      >
        ×
      </button>
    </div>
  );
}
