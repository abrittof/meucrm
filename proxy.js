// A "porta" do CRM: roda antes de qualquer tela ou dado.
// Sem login válido, tudo vai para /login (menos as telas de login e cadastro).
// Com login, renova o prazo da sessão.
import { NextResponse } from "next/server";
import { NOME_COOKIE, criarSessao, lerSessao, opcoesCookie } from "./lib/sessao.js";

const TELAS_PUBLICAS = ["/login", "/cadastro"];

export function proxy(request) {
  // Login e cadastro ficam sempre abertos (elas mesmas mandam quem já está logado para o CRM).
  if (TELAS_PUBLICAS.includes(request.nextUrl.pathname)) return NextResponse.next();

  const usuarioId = lerSessao(request.cookies.get(NOME_COOKIE)?.value);
  if (!usuarioId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Continua logado enquanto usa: cada acesso renova as 8 horas.
  const resposta = NextResponse.next();
  resposta.cookies.set(NOME_COOKIE, criarSessao(usuarioId), opcoesCookie);
  return resposta;
}

export const config = {
  // Vale para tudo, menos os arquivos internos de estilo e script do Next.js.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
