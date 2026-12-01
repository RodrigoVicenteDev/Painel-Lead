"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { VARIAVEIS } from "@/lib/leads";
import Modal from "../Modal";
import { excluirTemplate, salvarTemplate } from "./actions";

type T = { id: string; titulo: string; canal: "whatsapp" | "email"; assunto: string | null; conteudo: string };

/** Destaca {{variaveis}} no texto */
function ComVariaveis({ texto }: { texto: string }) {
  const partes = texto.split(/(\{\{\s*\w+\s*\}\})/g);
  return (
    <>
      {partes.map((p, i) =>
        /^\{\{\s*\w+\s*\}\}$/.test(p) ? (
          <span key={i} className="var">
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}

export default function TemplatesManager({ templates }: { templates: T[] }) {
  const [filtro, setFiltro] = useState<"" | "whatsapp" | "email">("");
  const [editando, setEditando] = useState<T | "novo" | null>(null);
  const [pending, start] = useTransition();
  const lista = templates.filter((t) => !filtro || t.canal === filtro);

  return (
    <>
      <div className="page-head">
        <h2>Templates</h2>
        <button className="btn" onClick={() => setEditando("novo")}>
          + Novo template
        </button>
      </div>

      <div className="filters">
        <div className="seg">
          {(
            [
              ["", "Todos"],
              ["whatsapp", "WhatsApp"],
              ["email", "E-mail"],
            ] as const
          ).map(([v, r]) => (
            <button key={v} className={filtro === v ? "on" : ""} onClick={() => setFiltro(v)}>
              {r}
            </button>
          ))}
        </div>
        <span className="muted" style={{ alignSelf: "center" }}>
          Variáveis: {VARIAVEIS.map((v) => `{{${v.chave}}}`).join(" ")} — preenchidas com os dados do lead ao usar.
        </span>
      </div>

      {lista.length === 0 ? (
        <div className="card">
          <div className="empty">Nenhum template {filtro ? "nesse canal" : "ainda"}.</div>
        </div>
      ) : (
        <div className="grid-cards" style={{ opacity: pending ? 0.6 : 1 }}>
          {lista.map((t) => (
            <div key={t.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <h3 style={{ fontSize: 15 }}>{t.titulo}</h3>
                <span className={`badge ${t.canal === "whatsapp" ? "badge-ok" : "badge-info"}`}>{t.canal === "whatsapp" ? "WhatsApp" : "E-mail"}</span>
              </div>
              {t.assunto && (
                <div className="muted" style={{ marginTop: 6 }}>
                  Assunto: <ComVariaveis texto={t.assunto} />
                </div>
              )}
              <div className="tmpl-body">
                <ComVariaveis texto={t.conteudo} />
              </div>
              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <button className="btn-outline btn-sm" onClick={() => setEditando(t)}>
                  Editar
                </button>
                <button className="btn-ghost" onClick={() => setEditando({ ...t, id: "", titulo: `${t.titulo} (cópia)` })}>
                  Duplicar
                </button>
                <button
                  className="btn-ghost"
                  style={{ marginLeft: "auto" }}
                  disabled={pending}
                  onClick={() => confirm(`Excluir o template "${t.titulo}"?`) && start(async () => void (await excluirTemplate(t.id)))}
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editando && <Form t={editando === "novo" ? null : editando} onClose={() => setEditando(null)} />}
    </>
  );
}

function Form({ t, onClose }: { t: T | null; onClose: () => void }) {
  const [res, action, pending] = useActionState(salvarTemplate, undefined);
  const [canal, setCanal] = useState<"whatsapp" | "email">(t?.canal ?? "whatsapp");
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (res?.ok) onClose();
  }, [res, onClose]);

  function inserir(chave: string) {
    const el = area.current;
    if (!el) return;
    const ini = el.selectionStart ?? el.value.length;
    const fim = el.selectionEnd ?? ini;
    const token = `{{${chave}}}`;
    el.setRangeText(token, ini, fim, "end");
    el.focus();
  }

  return (
    <Modal titulo={t?.id ? "Editar template" : "Novo template"} onClose={onClose} width={620}>
      <form action={action}>
        <input type="hidden" name="id" value={t?.id ?? ""} />
        <div className="grid-2">
          <label className="field">
            Título
            <input name="titulo" defaultValue={t?.titulo} required autoFocus placeholder="Ex.: Primeira abordagem" />
          </label>
          <label className="field">
            Canal
            <select name="canal" value={canal} onChange={(e) => setCanal(e.target.value as "whatsapp" | "email")}>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">E-mail</option>
            </select>
          </label>
        </div>
        {canal === "email" && (
          <label className="field mt-12">
            Assunto
            <input name="assunto" defaultValue={t?.assunto ?? ""} />
          </label>
        )}
        <label className="field mt-12">
          Conteúdo
          <textarea ref={area} name="conteudo" rows={8} defaultValue={t?.conteudo} required />
        </label>
        <div className="pill-row" style={{ marginTop: 8 }}>
          <span className="muted">Inserir:</span>
          {VARIAVEIS.map((v) => (
            <button type="button" key={v.chave} className="chip" title={v.desc} onClick={() => inserir(v.chave)}>
              {`{{${v.chave}}}`}
            </button>
          ))}
        </div>
        {res?.erro && <div className="err mt-12">{res.erro}</div>}
        <div className="modal-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Salvar template"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
