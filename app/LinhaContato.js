"use client";

import { useState, useTransition } from "react";
import { salvarAnotacao } from "./actions";
import SeletorEtapa from "./SeletorEtapa";

// Ex.: "4 de dez. de 2026 às 15:30" (sempre no horário de Brasília)
const formatoData = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

function dataLegivel(iso) {
  const partes = formatoData.formatToParts(new Date(iso));
  const v = (tipo) => partes.find((p) => p.type === tipo)?.value ?? "";
  return `${v("day")} de ${v("month")} de ${v("year")} às ${v("hour")}:${v("minute")}`;
}

export default function LinhaContato({ contato, anotacoes }) {
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [salvando, startTransition] = useTransition();
  const idPainel = `anotacoes-${contato.id}`;

  function enviar(evento) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const texto = form.texto.value;

    if (!texto.trim()) {
      setErro("Escreva a anotação antes de salvar.");
      form.texto.focus();
      return;
    }

    startTransition(async () => {
      const resposta = await salvarAnotacao(contato.id, texto);
      if (resposta.erro) {
        setErro(resposta.erro);
      } else {
        setErro("");
        form.reset();
        form.texto.focus();
      }
    });
  }

  return (
    <>
      <tr className={aberto ? "linha-aberta" : undefined}>
        <td className="nome">{contato.nome}</td>
        <td>{contato.email || <span className="apoio">—</span>}</td>
        <td className="telefone">{contato.telefone || <span className="apoio">—</span>}</td>
        <td>
          <SeletorEtapa contato={contato} />
        </td>
        <td className="acoes">
          <button
            type="button"
            className="botao-secundario"
            aria-expanded={aberto}
            aria-controls={idPainel}
            onClick={() => setAberto(!aberto)}
          >
            Anotações
            <span className="contador">{anotacoes.length}</span>
          </button>
        </td>
      </tr>

      {aberto && (
        <tr className="linha-anotacoes" id={idPainel}>
          <td colSpan={5}>
            <div className="painel-anotacoes">
              <form onSubmit={enviar} noValidate>
                <label className="campo">
                  <span>Nova anotação sobre {contato.nome}</span>
                  <textarea
                    name="texto"
                    rows={3}
                    placeholder="O que aconteceu nesse contato?"
                    aria-invalid={erro ? "true" : undefined}
                    onChange={() => erro && setErro("")}
                    autoFocus
                  />
                </label>
                {erro && (
                  <p className="mensagem-erro" role="alert">
                    {erro}
                  </p>
                )}
                <button type="submit" className="botao" disabled={salvando}>
                  {salvando ? "Salvando..." : "Salvar anotação"}
                </button>
              </form>

              {anotacoes.length === 0 ? (
                <p className="apoio sem-anotacoes">Nenhuma anotação ainda.</p>
              ) : (
                <ol className="historico">
                  {anotacoes.map((a) => (
                    <li key={a.id}>
                      <time dateTime={a.criadoEm}>{dataLegivel(a.criadoEm)}</time>
                      <p>{a.texto}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
