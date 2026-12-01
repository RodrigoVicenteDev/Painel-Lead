"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { copiar } from "@/lib/copiar";
import { CATEGORIAS_LINK } from "@/lib/leads";
import Modal from "../Modal";
import { excluirLink, salvarLink } from "./actions";

type L = { id: string; titulo: string; url: string; categoria: string; descricao: string | null };

function icone(categoria: string): [string, string] {
  const c = categoria.toLowerCase();
  if (c.includes("víde") || c.includes("vide")) return ["▶", "v"];
  if (c.includes("apresenta")) return ["PDF", "a"];
  if (c.includes("materia")) return ["≡", "m"];
  return ["↗", ""];
}

export default function LinksManager({ links }: { links: L[] }) {
  const categorias = Array.from(new Set([...CATEGORIAS_LINK, ...links.map((l) => l.categoria)]));
  const usadas = Array.from(new Set(links.map((l) => l.categoria)));
  const [filtro, setFiltro] = useState("");
  const [editando, setEditando] = useState<L | "novo" | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const lista = links.filter((l) => !filtro || l.categoria === filtro);

  return (
    <>
      <div className="page-head">
        <h2>Links</h2>
        <button className="btn" onClick={() => setEditando("novo")}>
          + Novo link
        </button>
      </div>

      {usadas.length > 1 && (
        <div className="filters">
          <div className="seg">
            <button className={!filtro ? "on" : ""} onClick={() => setFiltro("")}>
              Todos
            </button>
            {usadas.map((c) => (
              <button key={c} className={filtro === c ? "on" : ""} onClick={() => setFiltro(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ opacity: pending ? 0.6 : 1 }}>
        {lista.length === 0 ? (
          <div className="empty">
            Nenhum link ainda. Guarde aqui vídeos de apresentação, PDFs, tabelas de preço… e insira-os nas mensagens pelo &quot;Usar
            template&quot;.
          </div>
        ) : (
          lista.map((l) => {
            const [ico, cls] = icone(l.categoria);
            return (
              <div key={l.id} className="link-item">
                <div className={`link-ico ${cls}`}>{ico}</div>
                <div className="link-main">
                  <a href={l.url} target="_blank" rel="noreferrer">
                    <b>{l.titulo}</b>
                  </a>
                  <div className="muted">
                    {l.url}
                    {l.descricao ? ` · ${l.descricao}` : ""}
                  </div>
                </div>
                <span className="badge badge-neutral">{l.categoria}</span>
                <button
                  className="btn-outline btn-sm"
                  onClick={async () => {
                    const ok = await copiar(l.url);
                    setCopiado(ok ? l.id : `falhou:${l.id}`);
                    setTimeout(() => setCopiado((c) => (c?.endsWith(l.id) ? null : c)), 1800);
                  }}
                >
                  {copiado === l.id ? "Copiado!" : copiado === `falhou:${l.id}` ? "Não copiou" : "Copiar"}
                </button>
                <button className="btn-ghost" onClick={() => setEditando(l)}>
                  Editar
                </button>
                <button
                  className="btn-ghost"
                  disabled={pending}
                  onClick={() => confirm(`Excluir o link "${l.titulo}"?`) && start(async () => void (await excluirLink(l.id)))}
                >
                  Excluir
                </button>
              </div>
            );
          })
        )}
      </div>

      {editando && <Form l={editando === "novo" ? null : editando} categorias={categorias} onClose={() => setEditando(null)} />}
    </>
  );
}

function Form({ l, categorias, onClose }: { l: L | null; categorias: string[]; onClose: () => void }) {
  const [res, action, pending] = useActionState(salvarLink, undefined);
  useEffect(() => {
    if (res?.ok) onClose();
  }, [res, onClose]);

  return (
    <Modal titulo={l ? "Editar link" : "Novo link"} onClose={onClose}>
      <form action={action}>
        <input type="hidden" name="id" value={l?.id ?? ""} />
        <label className="field">
          Título
          <input name="titulo" defaultValue={l?.titulo} required autoFocus placeholder="Ex.: Vídeo de apresentação" />
        </label>
        <label className="field mt-12">
          URL
          <input name="url" defaultValue={l?.url} required placeholder="https://…" />
        </label>
        <div className="grid-2 mt-12">
          <label className="field">
            Categoria
            <input name="categoria" list="categorias-link" defaultValue={l?.categoria ?? "Vídeos"} />
            <datalist id="categorias-link">
              {categorias.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <label className="field">
            Descrição (opcional)
            <input name="descricao" defaultValue={l?.descricao ?? ""} />
          </label>
        </div>
        {res?.erro && <div className="err mt-12">{res.erro}</div>}
        <div className="modal-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Salvar link"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
