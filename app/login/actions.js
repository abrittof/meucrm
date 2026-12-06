"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { embaralharSenha, senhaConfere } from "@/lib/senha";
import { NOME_COOKIE, criarSessao, opcoesCookie } from "@/lib/sessao";
import { formatarUsuario } from "@/lib/usuarios";
import { limparTentativas, registrarTentativa } from "@/lib/tentativas";

const MENSAGEM_INVALIDO = "Usuário ou senha inválidos.";

// Usado quando o usuário não existe, para a resposta demorar o mesmo tempo
// e não revelar quais nomes de usuário existem.
const SENHA_FALSA = embaralharSenha("senha-que-nunca-confere");

// Confere usuário e senha. Se estiverem certos e o cadastro estiver aprovado, abre o CRM.
export async function entrar(_estadoAnterior, formData) {
  const digitado = String(formData.get("usuario") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (!process.env.SESSAO_SEGREDO) {
    // O detalhe fica só no registro do servidor; quem está na tela vê uma mensagem genérica.
    console.error("Falta SESSAO_SEGREDO no .env.local. Rode: npm run definir-acesso");
    return { erro: "Não foi possível entrar agora. Tente novamente mais tarde." };
  }

  const usuario = formatarUsuario(digitado);

  // Vale também para usuários que não existem, para não revelar quais existem.
  const minutos = usuario ? await registrarTentativa(usuario) : 0;
  if (minutos > 0) {
    const prazo = minutos === 1 ? "1 minuto" : `${minutos} minutos`;
    return { erro: `Muitas tentativas. Tente novamente em ${prazo}.`, usuario: digitado };
  }

  const db = await getDb();
  const conta = usuario ? await db.collection("usuarios").findOne({ usuario }) : null;
  const senhaCerta = senhaConfere(senha, conta?.senhaHash ?? SENHA_FALSA);

  if (!conta || !senhaCerta) {
    return { erro: MENSAGEM_INVALIDO, usuario: digitado };
  }
  await limparTentativas(usuario);
  if (conta.situacao !== "aprovado") {
    return { erro: "Seu cadastro ainda aguarda a aprovação do administrador.", usuario: digitado };
  }

  (await cookies()).set(NOME_COOKIE, criarSessao(conta._id), opcoesCookie);
  redirect("/");
}

// Apaga a sessão e volta para o login.
export async function sair() {
  (await cookies()).delete(NOME_COOKIE);
  redirect("/login");
}
