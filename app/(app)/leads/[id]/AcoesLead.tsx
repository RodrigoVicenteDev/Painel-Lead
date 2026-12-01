"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { FUNIL, MOTIVOS_PERDA, STATUS_LABEL, type Status } from "@/lib/leads";
import Modal from "../../Modal";
import { excluirLead, marcarPerdido, mudarStatus, reabrirLead } from "../actions";

export function EtapaSelect({ leadId, status }: { leadId: string; status: Status }) {
  const [pending, start] = useTransition();
  if (status === "perdido") return null;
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

export function PerdidoOuReabrir({ leadId, status, nome }: { leadId: string; status: Status; nome: string }) {
  const [aberto, setAberto] = useState(false);
  const [pending, start] = useTransition();

  if (status === "perdido") {
    return (
      <>
        <button className="btn-secondary btn-sm" disabled={pending} onClick={() => start(async () => void (await reabrirLead(leadId)))}>
          Reabrir lead
        </button>
        <button
          className="btn-danger-outline btn-sm"
          disabled={pending}
          onClick={() =>
            confirm(`Excluir "${nome}" DEFINITIVAMENTE?\n\nO histórico e os lembretes também serão apagados. Não dá para desfazer.`) &&
            start(async () => await excluirLead(leadId))
          }
        >
          Excluir definitivo
        </button>
      </>
    );
  }
  return (
    <>
      <button className="btn-ghost" onClick={() => setAberto(true)}>
        Disse não / Perdido
      </button>
      {aberto && <FormPerdido leadId={leadId} nome={nome} onClose={() => setAberto(false)} />}
    </>
  );
}

function FormPerdido({ leadId, nome, onClose }: { leadId: string; nome: string; onClose: () => void }) {
  const [res, action, pending] = useActionState(marcarPerdido, undefined);
  const [excluindo, startExcluir] = useTransition();
  useEffect(() => {
    if (res?.ok) onClose();
  }, [res, onClose]);

  return (
    <Modal titulo="Marcar como perdido" onClose={onClose}>
      <form action={action}>
        <input type="hidden" name="id" value={leadId} />
        <p style={{ marginTop: 0 }}>
          O contato disse <b>não</b>? O lead sai das listas e da agenda, mas o histórico fica guardado — você não perde o aprendizado e
          evita recontatar sem querer. Dá para reabrir depois.
        </p>
        <label className="field">
          Motivo
          <select name="motivo" defaultValue={MOTIVOS_PERDA[0]}>
            {MOTIVOS_PERDA.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="field mt-12">
          Observação
          <input name="observacao" placeholder="Detalhe, se quiser (ex.: contrato com concorrente até março)" />
        </label>
        {res?.erro && <div className="err mt-12">{res.erro}</div>}
        <div className="modal-foot" style={{ justifyContent: "space-between" }}>
          <button
            type="button"
            className="btn-danger-outline btn-sm"
            disabled={excluindo || pending}
            onClick={() => {
              if (confirm(`Excluir "${nome}" DEFINITIVAMENTE?\n\nO histórico e os lembretes também serão apagados. Não dá para desfazer.`)) {
                startExcluir(async () => await excluirLead(leadId));
              }
            }}
          >
            {excluindo ? "Excluindo…" : "Excluir definitivo"}
          </button>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button className="btn-secondary" type="submit" disabled={pending}>
              {pending ? "Salvando…" : "Marcar como perdido"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
