"use client";

import { useActionState } from "react";
import Link from "next/link";
import { cadastrar } from "./actions";

export default function FormularioCadastro() {
  const [estado, acao, enviando] = useActionState(cadastrar, null);

  if (estado?.ok) {
    return (
      <div className="cartao formulario-login">
        <h1>Cadastro enviado</h1>
        <p className="apoio">
          O usuário <strong>{estado.usuario}</strong> foi criado e aguarda a aprovação do administrador. Depois de
          aprovado, você já pode entrar.
        </p>
        <Link href="/login" className="botao botao-link">
          Ir para o login
        </Link>
      </div>
    );
  }

  const invalido = (campo) => (estado?.campo === campo ? "true" : undefined);

  return (
    <form className="cartao formulario-login" action={acao}>
      <h1>Criar acesso</h1>
      <p className="apoio">Seu cadastro precisa ser aprovado pelo administrador.</p>

      <label className="campo">
        <span>Usuário</span>
        <input
          name="usuario"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          defaultValue={estado?.usuario ?? ""}
          key={estado?.usuario ?? "vazio"}
          aria-invalid={invalido("usuario")}
          required
          autoFocus
        />
      </label>

      <label className="campo">
        <span>Senha</span>
        <input name="senha" type="password" autoComplete="new-password" aria-invalid={invalido("senha")} required />
      </label>

      <label className="campo">
        <span>Repita a senha</span>
        <input
          name="confirmacao"
          type="password"
          autoComplete="new-password"
          aria-invalid={invalido("confirmacao")}
          required
        />
      </label>

      {estado?.erro && (
        <p className="mensagem-erro" role="alert">
          {estado.erro}
        </p>
      )}

      <button type="submit" className="botao" disabled={enviando}>
        {enviando ? "Enviando..." : "Cadastrar"}
      </button>

      <p className="apoio rodape-login">
        Já tem acesso? <Link href="/login">Entrar</Link>
      </p>
    </form>
  );
}
