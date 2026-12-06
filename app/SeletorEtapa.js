"use client";

import { useOptimistic, useState, useTransition } from "react";
import { ETAPAS } from "@/lib/etapas";
import { mudarEtapa } from "./actions";

// A etiqueta de etapa do contato, que também serve para mudar a etapa.
export default function SeletorEtapa({ contato }) {
  const [erro, setErro] = useState("");
  const [salvando, startTransition] = useTransition();
  // Mostra a etapa escolhida enquanto salva; se der erro, volta para a anterior.
  const [etapa, setEtapa] = useOptimistic(contato.etapa);

  function mudar(evento) {
    const nova = evento.target.value;
    startTransition(async () => {
      setEtapa(nova);
      const resposta = await mudarEtapa(contato.id, nova);
      setErro(resposta.erro ?? "");
    });
  }

  return (
    <>
      <span className="etapa etapa-seletor" data-etapa={etapa}>
        <select value={etapa} onChange={mudar} disabled={salvando} aria-label={`Etapa de ${contato.nome}`}>
          {ETAPAS.map((e) => (
            <option key={e.valor} value={e.valor}>
              {e.nome}
            </option>
          ))}
        </select>
      </span>
      {erro && (
        <p className="mensagem-erro" role="alert">
          {erro}
        </p>
      )}
    </>
  );
}
