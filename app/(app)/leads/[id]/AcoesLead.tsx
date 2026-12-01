"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { ENCERRADOS, ENCERRAMENTO, encerrado, FUNIL, STATUS_LABEL, type Encerrado, type Status } from "@/lib/leads";
import Modal from "../../Modal";
import { encerrarLead, excluirLead, mudarStatus, reabrirLead } from "../actions";

export function EtapaSelect({ leadId, status }: { leadId: string; status: Status }) {
  const [pending, start] = useTransition();
  if (encerrado(status)) return null;
  return (
    <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      Etapa
      <select
        value={status}
        disabled={pending}
        style={{ width: "auto" }}
        onChange={(e) => {
          const s = e.target.value as Status;
          start(async () => void (await mudarStatus(leadId, s)));
        }}
      >
        {FUNIL.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </label>
  );
}

function confirmarExclusao(nome: string) {
  return confirm(`Excluir "${nome}" DEFINITIVAMENTE?\n\nO histórico e os lembretes também serão apagados. Não dá para desfazer.`);
}

/** "Encerrar lead" (perdido / infrutífero) — ou, se já encerrado, "Reabrir" e "Excluir definitivo". */
export function EncerrarOuReabrir({ leadId, status, nome }: { leadId: string; status: Status; nome: string }) {
  const [aberto, setAberto] = useState(false);
  const [pending, start] = useTransition();

  if (encerrado(status)) {
    return (
      <>
        <button className="btn-secondary btn-sm" disabled={pending} onClick={() => start(async () => void (await reabrirLead(leadId)))}>
          Reabrir lead
        </button>
        <button
          className="btn-danger-outline btn-sm"
          disabled={pending}
          onClick={() => confirmarExclusao(nome) && start(async () => await excluirLead(leadId))}
        >
          Excluir definitivo
        </button>
      </>
    );
  }
  return (
    <>
      <button className="btn-ghost" onClick={() => setAberto(true)}>
        Encerrar lead
      </button>
      {aberto && <FormEncerrar leadId={leadId} nome={nome} onClose={() => setAberto(false)} />}
    </>
  );
}

function FormEncerrar({ leadId, nome, onClose }: { leadId: string; nome: string; onClose: () => void }) {
  const [res, action, pending] = useActionState(encerrarLead, undefined);
  const [tipo, setTipo] = useState<Encerrado>("infrutifero");
  const [excluindo, startExcluir] = useTransition();
  useEffect(() => {
    if (res?.ok) onClose();
  }, [res, onClose]);

  const opcao = ENCERRAMENTO[tipo];

  return (
    <Modal titulo="Encerrar lead" onClose={onClose} width={580}>
      <form action={action}>
        <input type="hidden" name="id" value={leadId} />
        <input type="hidden" name="tipo" value={tipo} />

        <div className="grid-2" style={{ marginBottom: 12 }}>
          {ENCERRADOS.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setTipo(t)}
              className="card"
              style={{
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
                padding: "12px 14px",
                borderColor: tipo === t ? "var(--navy)" : "var(--border)",
                boxShadow: tipo === t ? "0 0 0 3px var(--info-bg)" : "var(--shadow)",
              }}
              aria-pressed={tipo === t}
            >
              <b style={{ color: "var(--navy)", display: "block" }}>
                {tipo === t ? "● " : "○ "}
                {ENCERRAMENTO[t].titulo}
              </b>
              <span className="muted">{ENCERRAMENTO[t].explica}</span>
            </button>
          ))}
        </div>

        <p className="muted" style={{ marginTop: 0 }}>
          O lead sai das listas e da agenda (lembretes pendentes são encerrados), mas o histórico fica guardado. Dá para reabrir depois.
        </p>

        <label className="field">
          Motivo
          <select key={tipo} name="motivo" defaultValue={opcao.motivos[0]}>
            {opcao.motivos.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="field mt-12">
          Observação
          <input
            name="observacao"
            placeholder={tipo === "perdido" ? "Ex.: contrato com concorrente até março" : "Ex.: liguei 3x em dias diferentes, ninguém atende"}
          />
        </label>
        {res?.erro && <div className="err mt-12">{res.erro}</div>}
        <div className="modal-foot" style={{ justifyContent: "space-between" }}>
          <button
            type="button"
            className="btn-danger-outline btn-sm"
            disabled={excluindo || pending}
            onClick={() => confirmarExclusao(nome) && startExcluir(async () => await excluirLead(leadId))}
          >
            {excluindo ? "Excluindo…" : "Excluir definitivo"}
          </button>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button className="btn-secondary" type="submit" disabled={pending}>
              {pending ? "Salvando…" : `Marcar como ${opcao.titulo.toLowerCase()}`}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
