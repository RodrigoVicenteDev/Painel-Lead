"use client";

import { useActionState } from "react";
import { entrar } from "./actions";

export default function LoginPage() {
  const [erro, action, pending] = useActionState(entrar, undefined);

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="gradient-line" />
        <div className="login-body">
          <div className="logo" style={{ textAlign: "center", fontSize: 30 }}>
            Painel<b>Lead</b>
          </div>
          <h1 className="login-title">Entrar</h1>
          <p className="login-sub">Gestão de leads</p>

          <form action={action} className="stack">
            <label className="field">
              E-mail
              <input name="email" type="email" autoComplete="username" autoFocus />
            </label>
            <label className="field">
              Senha
              <input name="senha" type="password" autoComplete="current-password" />
            </label>
            {erro && <div className="err">{erro}</div>}
            <button className="btn" type="submit" disabled={pending}>
              {pending ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>
        <div className="login-foot">
          Painel Lead — cada contato no seu tempo. <b>Não deixe esfriar!</b>
        </div>
      </div>
    </div>
  );
}
