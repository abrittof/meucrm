import { ETAPAS } from "@/lib/etapas";

// Os números do funil: total de contatos e quantos há em cada etapa.
export default function PainelFunil({ contatos }) {
  return (
    <section className="cartao painel-funil" aria-label="Números do funil">
      <dl>
        <div>
          <dt>Total de contatos</dt>
          <dd>{contatos.length}</dd>
        </div>
        {ETAPAS.map((e) => (
          <div key={e.valor} className="numero-etapa" data-etapa={e.valor}>
            <dt>{e.nome}</dt>
            <dd>{contatos.filter((c) => c.etapa === e.valor).length}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
