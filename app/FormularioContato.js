"use client";

import { useState, useTransition } from "react";
import { salvarContato } from "./actions";
import { formatarTelefone, MENSAGEM_TELEFONE } from "@/lib/telefone";
import { formatarEmail, MENSAGEM_EMAIL } from "@/lib/email";

export default function FormularioContato() {
  // erro = { campo: "nome" | "email" | "telefone", mensagem: "..." } ou null
  const [erro, setErro] = useState(null);
  const [salvando, startTransition] = useTransition();

  function enviar(evento) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const dados = Object.fromEntries(new FormData(form));

    if (!String(dados.nome).trim()) {
      setErro({ campo: "nome", mensagem: "Informe o nome do contato para salvar." });
      form.nome.focus();
      return;
    }
    if (formatarEmail(dados.email) === null) {
      setErro({ campo: "email", mensagem: MENSAGEM_EMAIL });
      form.email.focus();
      return;
    }
    if (formatarTelefone(dados.telefone) === null) {
      setErro({ campo: "telefone", mensagem: MENSAGEM_TELEFONE });
      form.telefone.focus();
      return;
    }

    startTransition(async () => {
      const resposta = await salvarContato(dados);
      if (resposta.erro) {
        setErro({ campo: resposta.campo, mensagem: resposta.erro });
        form[resposta.campo]?.focus();
      } else {
        setErro(null);
        form.reset();
        form.nome.focus();
      }
    });
  }

  return (
    <form className="cartao formulario" onSubmit={enviar} noValidate>
      <h2>Novo contato</h2>
      <div className="campos">
        <label className="campo">
          <span>Nome</span>
          <input
            name="nome"
            type="text"
            autoComplete="off"
            aria-invalid={erro?.campo === "nome" ? "true" : undefined}
            onChange={() => erro?.campo === "nome" && setErro(null)}
          />
        </label>
        <label className="campo">
          <span>Email</span>
          <input
            name="email"
            type="email"
            autoComplete="off"
            placeholder="nome@empresa.com.br"
            aria-invalid={erro?.campo === "email" ? "true" : undefined}
            onChange={() => erro?.campo === "email" && setErro(null)}
          />
        </label>
        <label className="campo">
          <span>Telefone</span>
          <input
            name="telefone"
            type="tel"
            autoComplete="off"
            placeholder="(11) 98765-4321"
            aria-invalid={erro?.campo === "telefone" ? "true" : undefined}
            onChange={() => erro?.campo === "telefone" && setErro(null)}
          />
        </label>
      </div>
      {erro && (
        <p className="mensagem-erro" role="alert">
          {erro.mensagem}
        </p>
      )}
      <button type="submit" className="botao" disabled={salvando}>
        {salvando ? "Salvando..." : "Salvar contato"}
      </button>
    </form>
  );
}
