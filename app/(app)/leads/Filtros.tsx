"use client";

import Link from "next/link";
import { useRef } from "react";
import { FILTRO_CANAL, STATUS, STATUS_LABEL } from "@/lib/leads";

type Opcao = { v: string; n: number };

export default function Filtros({
  valores,
  cidades,
  portes,
  view,
}: {
  valores: Record<string, string>;
  cidades: Opcao[];
  portes: Opcao[];
  view: "lista" | "kanban";
}) {
  const form = useRef<HTMLFormElement>(null);
  const enviar = () => form.current?.requestSubmit();
  const temFiltro = ["q", "status", "cidade", "porte", "cadastro", "canal"].some((k) => valores[k]);

  return (
    <form ref={form} method="get" action="/leads" className="filters">
      {view === "kanban" && <input type="hidden" name="view" value="kanban" />}
      <input name="q" defaultValue={valores.q} placeholder="Buscar empresa, CNPJ, contato, telefone…" style={{ minWidth: 260 }} />
      {view === "lista" && (
        <select name="status" defaultValue={valores.status} onChange={enviar}>
          <option value="">Etapa: ativos</option>
          <option value="todos">Etapa: todas (com encerrados)</option>
          <option value="encerrados">Encerrados (perdidos + infrutíferos)</option>
          {STATUS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      )}
      <select name="cidade" defaultValue={valores.cidade} onChange={enviar}>
        <option value="">Cidade: todas</option>
        {cidades.map((c) => (
          <option key={c.v} value={c.v}>
            {c.v} ({c.n})
          </option>
        ))}
        <option value="_sem">(sem cidade)</option>
      </select>
      <select name="porte" defaultValue={valores.porte} onChange={enviar}>
        <option value="">Porte: todos</option>
        {portes.map((p) => (
          <option key={p.v} value={p.v}>
            {p.v.charAt(0) + p.v.slice(1).toLowerCase()} ({p.n})
          </option>
        ))}
        <option value="_sem">(sem porte)</option>
      </select>
      <select name="cadastro" defaultValue={valores.cadastro} onChange={enviar}>
        <option value="">Cadastro: todos</option>
        <option value="receita">Enriquecido (Receita)</option>
        <option value="basico">Básico</option>
      </select>
      <select name="canal" defaultValue={valores.canal} onChange={enviar}>
        <option value="">Contato: todos</option>
        {FILTRO_CANAL.map(([v, r]) => (
          <option key={v} value={v}>
            {r}
          </option>
        ))}
      </select>
      {view === "lista" && (
        <select name="ordem" defaultValue={valores.ordem} onChange={enviar}>
          <option value="">Ordem: trabalhados recentes</option>
          <option value="nome">Ordem: nome A–Z</option>
          <option value="retorno">Ordem: próximo retorno</option>
        </select>
      )}
      <button className="btn-outline btn-sm" type="submit">
        Buscar
      </button>
      {temFiltro && (
        <Link href={view === "kanban" ? "/leads?view=kanban" : "/leads"} className="btn-ghost" style={{ alignSelf: "center" }}>
          Limpar
        </Link>
      )}
    </form>
  );
}
