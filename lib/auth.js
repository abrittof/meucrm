// Conferência de login usada pelas telas e pelas funções do servidor.
// Além do cookie, confere no banco se o usuário existe e está aprovado.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getDb } from "./db.js";
import { NOME_COOKIE, lerSessao } from "./sessao.js";

// Devolve o usuário conectado ({ _id, usuario, papel }) ou null.
export async function usuarioAtual() {
  const id = lerSessao((await cookies()).get(NOME_COOKIE)?.value);
  if (!id) return null;
  const db = await getDb();
  const usuario = await db
    .collection("usuarios")
    .findOne({ _id: new ObjectId(id), situacao: "aprovado" }, { projection: { usuario: 1, papel: 1 } });
  return usuario ?? null;
}

// Sem login válido, manda para a tela de login. Com login, devolve o usuário.
export async function exigirLogin() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login");
  return usuario;
}

// Só o admin passa. Os demais voltam para o CRM.
export async function exigirAdmin() {
  const usuario = await exigirLogin();
  if (usuario.papel !== "admin") redirect("/");
  return usuario;
}
