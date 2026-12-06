"use server";

import { getDb } from "@/lib/db";
import { embaralharSenha } from "@/lib/senha";
import { formatarUsuario, senhaValida, MENSAGEM_USUARIO, MENSAGEM_SENHA } from "@/lib/usuarios";

// Cria um usuário novo, sempre como "pendente". Só entra depois que o admin aprovar.
export async function cadastrar(_estadoAnterior, formData) {
  const digitado = String(formData.get("usuario") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");

  const usuario = formatarUsuario(digitado);
  if (!usuario) return { campo: "usuario", erro: MENSAGEM_USUARIO, usuario: digitado };
  if (!senhaValida(senha)) return { campo: "senha", erro: MENSAGEM_SENHA, usuario: digitado };
  if (senha !== confirmacao) return { campo: "confirmacao", erro: "As senhas não são iguais.", usuario: digitado };

  const db = await getDb();
  try {
    await db.collection("usuarios").insertOne({
      usuario,
      senhaHash: embaralharSenha(senha),
      papel: "usuario",
      situacao: "pendente",
      criadoEm: new Date(),
    });
  } catch (e) {
    if (e?.code === 11000) {
      return { campo: "usuario", erro: "Esse usuário já existe. Escolha outro.", usuario: digitado };
    }
    throw e;
  }

  return { ok: true, usuario };
}
