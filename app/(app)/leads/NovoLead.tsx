"use client";

import { useActionState, useState } from "react";
import Modal from "../Modal";
import { criarLead } from "./actions";

export default function NovoLead({ rotulo = "+ Novo lead" }: { rotulo?: string }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button className="btn" onClick={() => setAberto(true)}>
        {rotulo}
      </button>
      {aberto && <Form onClose={() => setAberto(false)} />}
    </>
  );
}

function Form({ onClose }: { onClose: () => void }) {
  const [res, action, pending] = useActionState(criarLead, undefined);
  return (
    <Modal titulo="Novo lead" onClose={onClose} width={680}>
      <form action={action}>
        <div className="form-grid">
          <label className="field">
            Empresa *
            <input name="nome" required autoFocus placeholder="Nome fantasia" />
          </label>
          <label className="field">
            Razão social
            <input name="razaoSocial" />
          </label>
          <label className="field">
            CNPJ
            <input name="cnpj" placeholder="00.000.000/0000-00" />
          </label>
          <label className="field">
            Contato
            <input name="contato" placeholder="Nome do responsável" />
          </label>
          <label className="field">
            Cargo
            <input name="cargo" placeholder="Ex.: gerente de frota" />
          </label>
          <label className="field">
            E-mail
            <input name="email" type="email" />
          </label>
          <label className="field">
            Telefone
            <input name="telefone" placeholder="(11) 0000-0000" />
          </label>
          <label className="field">
            WhatsApp
            <input name="whatsapp" placeholder="(11) 90000-0000" />
          </label>
          <label className="field">
            Site
            <input name="site" />
          </label>
          <label className="field">
            Cidade
            <input name="cidade" />
          </label>
          <label className="field">
            UF
            <input name="uf" maxLength={2} placeholder="SP" />
          </label>
          <label className="field">
            Origem
            <input name="origem" defaultValue="Manual" />
          </label>
        </div>
        <label className="field mt-12">
          Observações
          <textarea name="observacoes" rows={2} />
        </label>
        {res?.erro && <div className="err mt-12">{res.erro}</div>}
        <div className="modal-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Salvar lead"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
