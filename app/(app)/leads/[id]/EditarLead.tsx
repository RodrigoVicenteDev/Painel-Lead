"use client";

import { useActionState, useEffect, useState } from "react";
import type { Lead } from "@/lib/db/schema";
import Modal from "../../Modal";
import { atualizarLead } from "../actions";

type Campos = Pick<
  Lead,
  "id" | "nome" | "razaoSocial" | "cnpj" | "contato" | "cargo" | "email" | "telefone" | "whatsapp" | "site" | "cidade" | "uf" | "potencial" | "observacoes"
>;

export default function EditarLead({ lead }: { lead: Campos }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button className="btn-ghost" onClick={() => setAberto(true)}>
        Editar
      </button>
      {aberto && <Form lead={lead} onClose={() => setAberto(false)} />}
    </>
  );
}

function Form({ lead, onClose }: { lead: Campos; onClose: () => void }) {
  const [res, action, pending] = useActionState(atualizarLead, undefined);
  useEffect(() => {
    if (res?.ok) onClose();
  }, [res, onClose]);

  const v = (x: string | null) => x ?? "";
  return (
    <Modal titulo="Editar lead" onClose={onClose} width={700}>
      <form action={action}>
        <input type="hidden" name="id" value={lead.id} />
        <div className="note note-warn" style={{ marginBottom: 12 }}>
          Mudanças em <b>contato, cargo, e-mail, telefone e WhatsApp</b> vão automaticamente para o histórico de tratamento (com o valor
          antigo e o novo).
        </div>
        <div className="form-grid">
          <label className="field">
            Contato
            <input name="contato" defaultValue={v(lead.contato)} placeholder="Nome do responsável" autoFocus />
          </label>
          <label className="field">
            Cargo
            <input name="cargo" defaultValue={v(lead.cargo)} />
          </label>
          <label className="field">
            E-mail
            <input name="email" type="email" defaultValue={v(lead.email)} />
          </label>
          <label className="field">
            Telefone
            <input name="telefone" defaultValue={v(lead.telefone)} />
          </label>
          <label className="field">
            WhatsApp
            <input name="whatsapp" defaultValue={v(lead.whatsapp)} />
          </label>
          <label className="field">
            Potencial (R$/mês)
            <input name="potencial" defaultValue={lead.potencial ? Number(lead.potencial).toLocaleString("pt-BR") : ""} placeholder="Ex.: 8.000" />
          </label>
          <label className="field">
            Empresa *
            <input name="nome" defaultValue={lead.nome} required />
          </label>
          <label className="field">
            Razão social
            <input name="razaoSocial" defaultValue={v(lead.razaoSocial)} />
          </label>
          <label className="field">
            CNPJ
            <input name="cnpj" defaultValue={v(lead.cnpj)} />
          </label>
          <label className="field">
            Site
            <input name="site" defaultValue={v(lead.site)} />
          </label>
          <label className="field">
            Cidade
            <input name="cidade" defaultValue={v(lead.cidade)} />
          </label>
          <label className="field">
            UF
            <input name="uf" defaultValue={v(lead.uf)} maxLength={2} />
          </label>
        </div>
        <label className="field mt-12">
          Observações
          <textarea name="observacoes" rows={3} defaultValue={v(lead.observacoes)} />
        </label>
        {res?.erro && <div className="err mt-12">{res.erro}</div>}
        <div className="modal-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
