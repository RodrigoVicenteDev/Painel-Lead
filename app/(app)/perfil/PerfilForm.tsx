"use client";

import { useActionState, useEffect, useRef } from "react";
import { alterarSenha, atualizarPerfil, type Resultado } from "./actions";

function Aviso({ r }: { r: Resultado | undefined }) {
  if (!r) return null;
  if (r.erro) return <div className="err" style={{ marginTop: 10 }}>{r.erro}</div>;
  if (r.ok) return <div style={{ marginTop: 10, color: "var(--ok-fg)", fontSize: 13, fontWeight: 600 }}>{r.ok}</div>;
  return null;
}

export default function PerfilForm({ nome, email }: { nome: string; email: string }) {
  const [rp, acaoPerfil, pendP] = useActionState<Resultado | undefined, FormData>(atualizarPerfil, undefined);
  const [rs, acaoSenha, pendS] = useActionState<Resultado | undefined, FormData>(alterarSenha, undefined);
  const formSenha = useRef<HTMLFormElement>(null);

  // limpa os campos de senha depois de trocar com sucesso
  useEffect(() => {
    if (rs?.ok) formSenha.current?.reset();
  }, [rs]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, alignItems: "start", maxWidth: 860 }}>
      <form className="card" action={acaoPerfil}>
        <h3 style={{ fontSize: 16, marginBottom: 12 }}>Dados</h3>
        <div className="stack">
          <label className="field">
            Nome
            <input name="nome" defaultValue={nome} required />
          </label>
          <label className="field">
            E-mail (usado no login)
            <input name="email" type="email" defaultValue={email} required autoComplete="username" />
          </label>
        </div>
        <p className="muted" style={{ marginBottom: 0 }}>
          O primeiro nome entra no lugar de <span className="var">{"{{meu_nome}}"}</span> nos templates.
        </p>
        <Aviso r={rp} />
        <button className="btn" type="submit" disabled={pendP} style={{ marginTop: 14 }}>
          {pendP ? "Salvando…" : "Salvar"}
        </button>
      </form>

      <form ref={formSenha} className="card" action={acaoSenha}>
        <h3 style={{ fontSize: 16, marginBottom: 12 }}>Alterar senha</h3>
        <div className="stack">
          <label className="field">
            Senha atual
            <input name="atual" type="password" required autoComplete="current-password" />
          </label>
          <label className="field">
            Nova senha
            <input name="nova" type="password" required minLength={6} autoComplete="new-password" />
          </label>
          <label className="field">
            Confirmar nova senha
            <input name="confirma" type="password" required minLength={6} autoComplete="new-password" />
          </label>
        </div>
        <Aviso r={rs} />
        <button className="btn" type="submit" disabled={pendS} style={{ marginTop: 14 }}>
          {pendS ? "Alterando…" : "Alterar senha"}
        </button>
      </form>
    </div>
  );
}
