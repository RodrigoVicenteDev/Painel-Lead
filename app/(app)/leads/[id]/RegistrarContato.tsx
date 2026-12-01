"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addDias, hojeISO } from "@/lib/format";
import { MOTIVOS_LEMBRETE } from "@/lib/leads";
import { registrarInteracao } from "../actions";

const TIPOS = [
  ["whatsapp", "WhatsApp"],
  ["ligacao", "Ligação"],
  ["email", "E-mail"],
  ["reuniao", "Reunião"],
  ["nota", "Nota"],
] as const;

/** Formulário inline no topo do histórico: registra o contato e, opcionalmente, agenda o retorno. */
export default function RegistrarContato({ leadId }: { leadId: string }) {
  const [res, action, pending] = useActionState(registrarInteracao, undefined);
  const form = useRef<HTMLFormElement>(null);
  const [retorno, setRetorno] = useState("");

  useEffect(() => {
    if (res?.ok) {
      form.current?.reset();
      setRetorno("");
    }
  }, [res]);

  return (
    <form ref={form} action={action} className="tl-form">
      <input type="hidden" name="leadId" value={leadId} />
      <div className="grid-2">
        <label className="field">
          Tipo
          <select name="tipo" defaultValue="ligacao">
            {TIPOS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Quando
          <input type="date" name="dia" defaultValue={hojeISO()} max={hojeISO()} />
        </label>
      </div>
      <label className="field mt-12">
        O que aconteceu
        <textarea name="descricao" rows={2} placeholder="Ex.: falei com a recepção, pediram para procurar o Marcos (gerente de frota)…" />
      </label>
      <div className="grid-2 mt-12">
        <label className="field">
          Agendar retorno? (opcional)
          <input type="date" name="retorno" value={retorno} min={hojeISO()} onChange={(e) => setRetorno(e.target.value)} />
        </label>
        <label className="field">
          Motivo do retorno
          <select name="retornoMotivo" defaultValue="Retornar contato" disabled={!retorno}>
            {MOTIVOS_LEMBRETE.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        <div className="pill-row">
          {[
            ["Amanhã", 1],
            ["+3 dias", 3],
            ["+1 semana", 7],
          ].map(([r, d]) => (
            <button type="button" key={r} className="chip" onClick={() => setRetorno(addDias(hojeISO(), d as number))}>
              retorno {r}
            </button>
          ))}
        </div>
        <button className="btn btn-sm" type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Registrar no histórico"}
        </button>
      </div>
      {res?.erro && <div className="err" style={{ marginTop: 8 }}>{res.erro}</div>}
    </form>
  );
}
