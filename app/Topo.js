import Link from "next/link";
import { sair } from "./login/actions";

// Topo das telas internas: título, navegação e o botão Sair.
export default function Topo({ usuario, pendentes = 0, titulo, subtitulo }) {
  return (
    <header className="topo">
      <div>
        <h1>{titulo}</h1>
        <p className="apoio">{subtitulo}</p>
      </div>
      <div className="topo-acoes">
        <span className="apoio conectado">
          Conectado como <strong>{usuario.usuario}</strong>
        </span>
        {usuario.papel === "admin" && (
          <nav className="topo-nav">
            <Link href="/">Contatos</Link>
            <Link href="/usuarios">
              Usuários
              {pendentes > 0 && <span className="contador contador-destaque">{pendentes}</span>}
            </Link>
          </nav>
        )}
        <form action={sair}>
          <button type="submit" className="botao-secundario">
            Sair
          </button>
        </form>
      </div>
    </header>
  );
}
