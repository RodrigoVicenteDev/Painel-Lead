"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CAMPOS, type CampoChave, type Mapeamento } from "@/lib/importar-campos";
import { fone } from "@/lib/format";
import { analisarPlanilha, importarPlanilha, previsualizar, type Analise, type Previa } from "./actions";

type AnaliseOk = Exclude<Analise, { erro: string }>;
type PreviaOk = Exclude<Previa, { erro: string }>;

export default function Importador() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [analise, setAnalise] = useState<AnaliseOk | null>(null);
  const [mapa, setMapa] = useState<Mapeamento>({});
  const [origem, setOrigem] = useState("");
  const [ignorarInativas, setIgnorarInativas] = useState(false);
  const [previa, setPrevia] = useState<PreviaOk | null>(null);
  const [importados, setImportados] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function dados(extra?: Record<string, string>) {
    const fd = new FormData();
    if (arquivo) fd.set("arquivo", arquivo);
    if (analise) fd.set("aba", analise.aba);
    fd.set("mapa", JSON.stringify(mapa));
    fd.set("origem", origem);
    if (ignorarInativas) fd.set("ignorarInativas", "on");
    for (const [k, v] of Object.entries(extra ?? {})) fd.set(k, v);
    return fd;
  }

  function analisar(aba?: string) {
    setErro(null);
    setPrevia(null);
    start(async () => {
      const r = await analisarPlanilha(dados(aba ? { aba } : undefined));
      if ("erro" in r) return setErro(r.erro);
      setAnalise(r);
      setMapa(r.sugerido);
      if (!origem && arquivo) setOrigem(`Planilha ${arquivo.name.replace(/\.[^.]+$/, "")}`);
    });
  }

  function verPrevia() {
    setErro(null);
    start(async () => {
      const r = await previsualizar(dados());
      if ("erro" in r) return setErro(r.erro);
      setPrevia(r);
    });
  }

  function importar() {
    setErro(null);
    start(async () => {
      const r = await importarPlanilha(dados());
      if ("erro" in r) return setErro(r.erro);
      setImportados(r.importados);
    });
  }

  function mudarCampo(c: CampoChave, v: string) {
    setPrevia(null);
    setMapa((m) => {
      const novo = { ...m };
      if (v === "") delete novo[c];
      else novo[c] = Number(v);
      return novo;
    });
  }

  if (importados !== null) {
    return (
      <div className="card">
        <div className="note note-ok" style={{ fontSize: 15 }}>
          <b>{importados} leads importados</b> com origem &quot;{origem}&quot;.
        </div>
        <div className="page-actions mt-12">
          <Link href="/leads" className="btn">
            Ver leads
          </Link>
          <button
            className="btn-outline"
            onClick={() => {
              setArquivo(null);
              setAnalise(null);
              setPrevia(null);
              setImportados(null);
              setOrigem("");
            }}
          >
            Importar outra planilha
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      {/* 1. arquivo */}
      <div className="card">
        <div className="sec-title">
          <h3>1. Arquivo</h3>
        </div>
        <div className="filters" style={{ margin: 0, alignItems: "center" }}>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            style={{ maxWidth: 420 }}
            onChange={(e) => {
              setArquivo(e.target.files?.[0] ?? null);
              setAnalise(null);
              setPrevia(null);
              setOrigem("");
            }}
          />
          <button className="btn" disabled={!arquivo || pending} onClick={() => analisar()}>
            {pending && !analise ? "Lendo…" : "Ler planilha"}
          </button>
          {analise && analise.abas.length > 1 && (
            <select value={analise.aba} onChange={(e) => analisar(e.target.value)} style={{ width: "auto" }}>
              {analise.abas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          )}
        </div>
        {analise && (
          <p className="muted" style={{ marginBottom: 0 }}>
            Aba &quot;{analise.aba}&quot; · <b>{analise.total} linhas</b> · {analise.cabecalhos.length} colunas ·{" "}
            {Object.keys(mapa).length} reconhecidas automaticamente
          </p>
        )}
      </div>

      {/* 2. mapeamento */}
      {analise && (
        <div className="card">
          <div className="sec-title">
            <h3>2. De qual coluna vem cada campo?</h3>
          </div>
          <div className="map-row" style={{ fontSize: 12, color: "var(--text-4)", fontWeight: 700 }}>
            <span>CAMPO DO PAINEL</span>
            <span>COLUNA DA PLANILHA</span>
            <span>EXEMPLO</span>
          </div>
          {CAMPOS.map((c) => {
            const i = mapa[c.chave];
            return (
              <div key={c.chave} className="map-row">
                <span className="lbl">
                  {c.label}
                  {c.obrigatorio && " *"}
                </span>
                <select value={i ?? ""} onChange={(e) => mudarCampo(c.chave, e.target.value)}>
                  <option value="">— não importar —</option>
                  {analise.cabecalhos.map((h, idx) => (
                    <option key={idx} value={idx}>
                      {h || `(coluna ${idx + 1})`}
                    </option>
                  ))}
                </select>
                <span className="ex" title={i !== undefined ? analise.exemplos[i] : ""}>
                  {i !== undefined ? analise.exemplos[i] || "(vazio)" : ""}
                </span>
              </div>
            );
          })}
          {mapa.contato === undefined && (
            <div className="note note-info mt-12">
              A planilha não tem coluna de <b>contato (pessoa)</b> — tudo bem: o campo fica vazio e você preenche quando descobrir com quem
              falar. A troca vai para o histórico.
            </div>
          )}
          <div className="grid-2 mt-12">
            <label className="field">
              Origem (aparece em cada lead)
              <input value={origem} onChange={(e) => (setOrigem(e.target.value), setPrevia(null))} />
            </label>
            <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: 8, color: "var(--text-2)", alignSelf: "end" }}>
              <input
                type="checkbox"
                checked={ignorarInativas}
                onChange={(e) => (setIgnorarInativas(e.target.checked), setPrevia(null))}
                style={{ width: "auto" }}
              />
              Ignorar empresas INAPTA/BAIXADA na Receita
            </label>
          </div>
          <div className="modal-foot">
            <button className="btn-outline" disabled={pending || mapa.nome === undefined} onClick={verPrevia}>
              {pending && !previa ? "Calculando…" : "Pré-visualizar"}
            </button>
          </div>
        </div>
      )}

      {/* 3. prévia */}
      {previa && (
        <div className="card">
          <div className="sec-title">
            <h3>3. Conferir e importar</h3>
          </div>
          <div className="kpi-row" style={{ marginTop: 0 }}>
            <div className="kpi k-ok">
              <small>Novos a importar</small>
              <strong>{previa.novos}</strong>
            </div>
            <div className="kpi">
              <small>Já existem (ignorados)</small>
              <strong>{previa.duplicados}</strong>
            </div>
            <div className="kpi k-warn">
              <small>Sem nome (ignorados)</small>
              <strong>{previa.semNome}</strong>
            </div>
            <div className="kpi k-danger">
              <small>INAPTA/BAIXADA {ignorarInativas ? "ignoradas" : "que entram"}</small>
              <strong>{ignorarInativas ? previa.inativas : previa.inativasNaBase}</strong>
            </div>
          </div>
          {previa.cnpjRepetido > 0 && (
            <div className="note note-warn" style={{ marginBottom: 12 }}>
              {previa.cnpjRepetido} linhas novas compartilham CNPJ com outra linha — provavelmente a mesma empresa listada mais de uma vez.
              Todas entram; o detalhe do lead avisa &quot;Mesmo CNPJ&quot;.
            </div>
          )}
          {previa.amostra.length > 0 && (
            <>
              <p className="muted" style={{ marginTop: 0 }}>
                Primeiros leads novos:
              </p>
              <div style={{ overflowX: "auto" }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Empresa</th>
                      <th>Cidade</th>
                      <th>CNPJ</th>
                      <th>WhatsApp</th>
                      <th>E-mail</th>
                      <th>Receita</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previa.amostra.map((a, i) => (
                      <tr key={i}>
                        <td>
                          <b>{a.nome}</b>
                        </td>
                        <td>{a.cidade ?? "—"}</td>
                        <td className="nowrap">{a.cnpj ?? "—"}</td>
                        <td className="nowrap">{a.whatsapp ? fone(a.whatsapp) : "—"}</td>
                        <td>{a.email ?? "—"}</td>
                        <td>{a.situacao ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <div className="modal-foot">
            <button className="btn" disabled={pending || previa.novos === 0} onClick={importar}>
              {pending ? "Importando…" : `Importar ${previa.novos} leads`}
            </button>
          </div>
        </div>
      )}

      {erro && <div className="note note-danger">{erro}</div>}
    </div>
  );
}
