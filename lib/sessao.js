// Sessão do usuário, guardada num cookie assinado.
//
// O cookie leva o id do usuário, a data de validade e uma assinatura feita com
// SESSAO_SEGREDO (do .env.local). Sem o segredo, ninguém consegue criar ou
// alterar um cookie válido (por exemplo, trocar o id para outro usuário).
import { createHmac } from "node:crypto";
import { textosIguais } from "./senha.js";

export const NOME_COOKIE = "crm_sessao";
export const DURACAO_SEGUNDOS = 8 * 60 * 60; // 8 horas sem usar = desconecta

function assinar(texto) {
  const segredo = process.env.SESSAO_SEGREDO;
  if (!segredo) return null;
  return createHmac("sha256", segredo).update(texto).digest("hex");
}

// Cria o conteúdo do cookie para o usuário, válido por DURACAO_SEGUNDOS a partir de agora.
export function criarSessao(usuarioId) {
  const id = String(usuarioId);
  const expira = Date.now() + DURACAO_SEGUNDOS * 1000;
  const assinatura = assinar(`${id}.${expira}`);
  if (!assinatura) throw new Error("Falta SESSAO_SEGREDO no .env.local");
  return `${id}.${expira}.${assinatura}`;
}

// Confere o cookie. Devolve o id do usuário se for verdadeiro e estiver no prazo; senão, null.
export function lerSessao(valor) {
  const [id, expira, assinatura] = String(valor ?? "").split(".");
  if (!/^[0-9a-f]{24}$/.test(id ?? "") || !expira || !assinatura) return null;
  if (!(Number(expira) > Date.now())) return null;
  const esperada = assinar(`${id}.${expira}`);
  return esperada && textosIguais(assinatura, esperada) ? id : null;
}

// Opções do cookie: invisível para o JavaScript da página e só por HTTPS na internet.
export const opcoesCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: DURACAO_SEGUNDOS,
};
