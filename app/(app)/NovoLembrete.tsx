"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { addDias, hojeISO } from "@/lib/format";
import { MOTIVOS_LEMBRETE } from "@/lib/leads";
import Modal from "./Modal";
import { buscarLeads, criarLembrete } from "./leads/actions";

type LeadOpcao = { id: string; nome: string; cidade: string | null; contato: string | null };

/** Botão + modal de novo lembrete. Sem `leadId`, mostra um seletor de lead (usado na Agenda). */
export default function NovoLembrete({
  leadId,
  rotulo = "+ Lembrete",
  classe = "btn-outline btn-sm",
}: {
  leadId?: string;
  rotulo?: string;
  classe?: string;
}) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button className={classe} onClick={() => setAberto(true)}>
        {rotulo}
      </button>
      {aberto && <Form leadId={leadId} onClose={() => setAberto(false)} />}
    </>
  );
}

function Form({ leadId, onClose }: { leadId?: string; onClose: () => void }) {
  const [res, action, pending] = useActionState(criarLembrete, undefined);
  const [dia, setDia] = useState(addDias(hojeISO(), 3));
  const [escolhido, setEscolhido] = useState<LeadOpcao | null>(null);

  useEffect(() => {
    if (res?.ok) onClose();
  }, [res, onClose]);

  return (
    <Modal titulo="Novo lembrete" onClose={onClose}>
      <form action={action}>
        {leadId ? <input type="hidden" name="leadId" value={leadId} /> : <SeletorLead valor={escolhido} onChange={setEscolhido} />}
        <div className="grid-2 mt-12">
          <label className="field">
            Data
            <input type="date" name="data" value={dia} onChange={(e) => setDia(e.target.value)} required />
          </label>
          <label className="field">
            Motivo
            <select name="motivo" defaultValue="Retornar contato">
              {MOTIVOS_LEMBRETE.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="pill-row" style={{ marginTop: 8 }}>
          {[
            ["Amanhã", 1],
            ["+3 dias", 3],
            ["+1 semana", 7],
            ["+15 dias", 15],
            ["+1 mês", 30],
          ].map(([r, d]) => (
            <button type="button" key={r} className="chip" onClick={() => setDia(addDias(hojeISO(), d as number))}>
              {r}
            </button>
          ))}
        </div>
        <label className="field mt-12">
          Observação
          <input name="observacao" placeholder="Ex.: cobrar resposta da proposta" />
        </label>
        {res?.erro && <div className="err mt-12">{res.erro}</div>}
        <div className="modal-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Agendar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function SeletorLead({ valor, onChange }: { valor: LeadOpcao | null; onChange: (l: LeadOpcao | null) => void }) {
  const [q, setQ] = useState("");
  const [opcoes, setOpcoes] = useState<LeadOpcao[]>([]);
  const [, start] = useTransition();

  useEffect(() => {
    if (valor || q.trim().length < 2) {
      setOpcoes([]);
      return;
    }
    const t = setTimeout(() => start(async () => setOpcoes(await buscarLeads(q))), 250);
    return () => clearTimeout(t);
  }, [q, valor]);

  if (valor) {
    return (
      <div className="note note-info" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>
          <b>{valor.nome}</b>
          {valor.cidade ? ` · ${valor.cidade}` : ""}
        </span>
        <input type="hidden" name="leadId" value={valor.id} />
        <button type="button" className="btn-ghost" onClick={() => onChange(null)}>
          trocar
        </button>
      </div>
    );
  }
  return (
    <label className="field">
      Lead
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Digite o nome da empresa ou CNPJ…" autoFocus />
      {opcoes.length > 0 && (
        <div className="card" style={{ padding: 4, marginTop: 4 }}>
          {opcoes.map((o) => (
            <button
              type="button"
              key={o.id}
              className="btn-ghost"
              style={{ display: "block", width: "100%", textAlign: "left", padding: "7px 10px" }}
              onClick={() => onChange(o)}
            >
              <b style={{ color: "var(--navy)" }}>{o.nome}</b>
              <span className="muted"> {[o.cidade, o.contato].filter(Boolean).join(" · ")}</span>
            </button>
          ))}
        </div>
      )}
    </label>
  );
}
