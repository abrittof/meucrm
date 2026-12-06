"use client";

import { useActionState } from "react";
import Link from "next/link";
import { entrar } from "./actions";

export default function FormularioLogin() {
  const [estado, acao, entrando] = useActionState(entrar, null);

  return (
    <form className="cartao formulario-login" action={acao}>
      <h1>Meu CRM</h1>
      <p className="apoio">Entre para acessar seus contatos.</p>

      <label className="campo">
        <span>Usuário</span>
        <input
          name="usuario"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          defaultValue={estado?.usuario ?? ""}
          key={estado?.usuario ?? "vazio"}
          aria-invalid={estado?.erro ? "true" : undefined}
          required
          autoFocus
        />
      </label>

      <label className="campo">
        <span>Senha</span>
        <input
          name="senha"
          type="password"
          autoComplete="current-password"
          aria-invalid={estado?.erro ? "true" : undefined}
          required
        />
      </label>

      {estado?.erro && (
        <p className="mensagem-erro" role="alert">
          {estado.erro}
        </p>
      )}

      <button type="submit" className="botao" disabled={entrando}>
        {entrando ? "Entrando..." : "Entrar"}
      </button>

      <p className="apoio rodape-login">
        Não tem acesso? <Link href="/cadastro">Cadastre-se</Link>
      </p>
    </form>
  );
}
