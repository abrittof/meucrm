"use client";

// Aparece quando algo falha de forma inesperada (por exemplo, o banco fora do ar).
// Mostra só uma mensagem genérica: o detalhe do erro fica no registro do servidor.
export default function Erro({ retry }) {
  return (
    <main className="tela-login">
      <div className="cartao formulario-login">
        <h1>Algo deu errado</h1>
        <p className="apoio">Não foi possível concluir. Tente novamente em instantes.</p>
        <button type="button" className="botao" onClick={() => retry()}>
          Tentar de novo
        </button>
      </div>
    </main>
  );
}
