"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { exigirLogin } from "@/lib/auth";
import { formatarTelefone, MENSAGEM_TELEFONE } from "@/lib/telefone";
import { formatarEmail, MENSAGEM_EMAIL } from "@/lib/email";
import { ETAPAS } from "@/lib/etapas";

// Recebe os dados do formulário, confere e grava no banco.
export async function salvarContato(dados) {
  const usuario = await exigirLogin();
  const nome = String(dados?.nome ?? "").trim();
  const email = formatarEmail(dados?.email);
  const telefone = formatarTelefone(dados?.telefone);

  if (!nome) {
    return { campo: "nome", erro: "Informe o nome do contato para salvar." };
  }
  if (nome.length > 200) {
    return { campo: "nome", erro: "O nome está muito longo. Use até 200 caracteres." };
  }
  if (email === null) {
    return { campo: "email", erro: MENSAGEM_EMAIL };
  }
  if (telefone === null) {
    return { campo: "telefone", erro: MENSAGEM_TELEFONE };
  }

  const db = await getDb();
  await db.collection("contatos").insertOne({
    donoId: usuario._id, // o contato pertence a quem cadastrou
    nome,
    email,
    telefone,
    etapa: "novo", // toda pessoa nova entra no começo do funil
    criadoEm: new Date(), // data de cadastro automática
  });

  // Pede para a página inicial buscar a lista de novo.
  revalidatePath("/");
  return { ok: true };
}

// Muda a etapa do funil de um contato do próprio usuário.
export async function mudarEtapa(contatoId, etapa) {
  const usuario = await exigirLogin();
  if (!ETAPAS.some((e) => e.valor === etapa)) {
    return { erro: "Etapa inválida." };
  }
  if (typeof contatoId !== "string" || !ObjectId.isValid(contatoId)) {
    return { erro: "Contato não encontrado." };
  }

  const db = await getDb();
  const resultado = await db
    .collection("contatos")
    .updateOne({ _id: new ObjectId(contatoId), donoId: usuario._id }, { $set: { etapa } });
  if (resultado.matchedCount === 0) {
    return { erro: "Contato não encontrado." };
  }

  revalidatePath("/");
  return { ok: true };
}

// Grava uma anotação nova no histórico de um contato.
export async function salvarAnotacao(contatoId, textoDigitado) {
  const usuario = await exigirLogin();
  const texto = String(textoDigitado ?? "").trim();
  if (!texto) {
    return { erro: "Escreva a anotação antes de salvar." };
  }
  if (texto.length > 5000) {
    return { erro: "A anotação está muito longa. Use até 5.000 caracteres." };
  }
  if (typeof contatoId !== "string" || !ObjectId.isValid(contatoId)) {
    return { erro: "Contato não encontrado." };
  }

  const db = await getDb();
  const _id = new ObjectId(contatoId);
  // Só aceita anotação em contato do próprio usuário.
  const contato = await db.collection("contatos").findOne({ _id, donoId: usuario._id });
  if (!contato) {
    return { erro: "Contato não encontrado." };
  }

  await db.collection("anotacoes").insertOne({
    contatoId: _id,
    texto,
    criadoEm: new Date(), // data em que a anotação foi escrita
  });

  revalidatePath("/");
  return { ok: true };
}
