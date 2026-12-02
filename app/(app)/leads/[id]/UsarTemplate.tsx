"use client";

import { useMemo, useState, useTransition } from "react";
import { copiar } from "@/lib/copiar";
import { abrirWhatsApp } from "@/lib/whatsapp";
import { linkEmail, linkWhatsApp, renderTemplate, type DadosTemplate } from "@/lib/leads";
import Modal from "../../Modal";
import { registrarEnvioTemplate } from "../actions";

type T = { id: string; titulo: string; canal: "whatsapp" | "email"; assunto: string | null; conteudo: string };
type Lk = { id: string; titulo: string; url: string; categoria: string };

export default function UsarTemplate(props: {
  leadId: string;
  whatsapp: string | null;
  email: string | null;
  jaContatado: boolean;
  dados: DadosTemplate;
  templates: T[];
  links: Lk[];
}) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button className="btn-outline btn-sm" onClick={() => setAberto(true)}>
        Usar template
      </button>
      {aberto && <Form {...props} onClose={() => setAberto(false)} />}
    </>
  );
}

function Form({
  leadId,
  whatsapp,
  email,
  jaContatado,
  dados,
  templates,
  links,
  onClose,
}: {
  leadId: string;
  whatsapp: string | null;
  email: string | null;
  jaContatado: boolean;
  dados: DadosTemplate;
  templates: T[];
  links: Lk[];
  onClose: () => void;
}) {
  // sugestão inicial: sem contato ainda -> "primeira abordagem"; já houve contato -> "follow-up/cobrança"
  const disponiveis = templates.filter((t) => (t.canal === "whatsapp" ? whatsapp : email));
  const preferido = jaContatado ? /follow|cobran|retorno/i : /primeir|abordagem|apresenta/i;
  const inicial = disponiveis.find((t) => preferido.test(t.titulo)) ?? disponiveis[0] ?? templates[0];
  const [tid, setTid] = useState(inicial?.id ?? "");
  const t = useMemo(() => templates.find((x) => x.id === tid), [templates, tid]);
  const [texto, setTexto] = useState(inicial ? renderTemplate(inicial.conteudo, dados) : "");
  const [assunto, setAssunto] = useState(inicial?.assunto ? renderTemplate(inicial.assunto, dados) : "");
  const [registrar, setRegistrar] = useState(true);
  const [cobrar, setCobrar] = useState("3");
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!templates.length) {
    return (
      <Modal titulo="Usar template" onClose={onClose}>
        <div className="empty">
          Nenhum template cadastrado ainda. Crie em <a href="/templates" className="strong-navy">Templates</a>.
        </div>
      </Modal>
    );
  }

  function escolher(id: string) {
    const novo = templates.find((x) => x.id === id);
    setTid(id);
    setTexto(novo ? renderTemplate(novo.conteudo, dados) : "");
    setAssunto(novo?.assunto ? renderTemplate(novo.assunto, dados) : "");
  }

  async function copiarTexto() {
    const ok = await copiar(t?.canal === "email" && assunto ? `${assunto}\n\n${texto}` : texto);
    if (!ok) return setMsg("Não consegui copiar automaticamente — selecione o texto acima e copie (Ctrl+C). Nada foi registrado.");
    concluir();
  }

  function concluir(abrir?: () => void) {
    abrir?.();
    if (!registrar || !t) return onClose();
    start(async () => {
      const r = await registrarEnvioTemplate(leadId, t.canal, t.titulo, texto, Number(cobrar) || null);
      if (r?.erro) setMsg(r.erro);
      else onClose();
    });
  }

  const wa = t?.canal === "whatsapp" ? linkWhatsApp(whatsapp, texto) : null;
  const mail = t?.canal === "email" ? linkEmail(email, assunto, texto) : null;

  return (
    <Modal titulo="Usar template" onClose={onClose} width={640}>
      <label className="field">
        Template
        <select value={tid} onChange={(e) => escolher(e.target.value)}>
          {(["whatsapp", "email"] as const).map((canal) => (
            <optgroup key={canal} label={canal === "whatsapp" ? "WhatsApp" : "E-mail"}>
              {templates
                .filter((x) => x.canal === canal)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.titulo}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>

      {t?.canal === "email" && (
        <label className="field mt-12">
          Assunto
          <input value={assunto} onChange={(e) => setAssunto(e.target.value)} />
        </label>
      )}
      <label className="field mt-12">
        Mensagem (já preenchida — pode ajustar antes de enviar)
        <textarea rows={7} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>

      {links.length > 0 && (
        <label className="field mt-12">
          Inserir link
          <select
            value=""
            onChange={(e) => {
              const l = links.find((x) => x.id === e.target.value);
              if (l) setTexto((s) => `${s.trimEnd()}\n${l.url}`);
            }}
          >
            <option value="">Escolha um link da biblioteca…</option>
            {links.map((l) => (
              <option key={l.id} value={l.id}>
                {l.categoria} — {l.titulo}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="grid-2 mt-12" style={{ alignItems: "end" }}>
        <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: 8, color: "var(--text-2)" }}>
          <input type="checkbox" checked={registrar} onChange={(e) => setRegistrar(e.target.checked)} style={{ width: "auto" }} />
          Registrar no histórico
        </label>
        <label className="field">
          Lembrete para cobrar resposta
          <select value={cobrar} onChange={(e) => setCobrar(e.target.value)} disabled={!registrar}>
            <option value="">Não criar</option>
            <option value="2">em 2 dias</option>
            <option value="3">em 3 dias</option>
            <option value="5">em 5 dias</option>
            <option value="7">em 1 semana</option>
          </select>
        </label>
      </div>

      {t?.canal === "whatsapp" && !whatsapp && <div className="note note-warn mt-12">Este lead não tem WhatsApp cadastrado — use "Copiar texto".</div>}
      {t?.canal === "email" && !email && <div className="note note-warn mt-12">Este lead não tem e-mail cadastrado — use "Copiar texto".</div>}
      {msg && <div className="err mt-12">{msg}</div>}

      <div className="modal-foot">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Fechar
        </button>
        <button
          type="button"
          className="btn-outline"
          disabled={pending}
          onClick={copiarTexto}
        >
          Copiar texto
        </button>
        {t?.canal === "whatsapp" && (
          <button type="button" className="btn" disabled={!wa || pending} onClick={() => concluir(() => void abrirWhatsApp(whatsapp, texto))}>
            Abrir no WhatsApp
          </button>
        )}
        {t?.canal === "email" && (
          <button type="button" className="btn" disabled={!mail || pending} onClick={() => concluir(() => (window.location.href = mail!))}>
            Abrir e-mail
          </button>
        )}
      </div>
    </Modal>
  );
}
