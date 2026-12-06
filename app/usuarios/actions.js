"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";

// Só o admin aprova. O usuário passa de "pendente" para "aprovado" e já pode entrar.
export async function aprovarUsuario(formData) {
  await exigirAdmin();
  const id = String(formData.get("id") ?? "");
  if (!ObjectId.isValid(id)) return;

  const db = await getDb();
  await db
    .collection("usuarios")
    .updateOne({ _id: new ObjectId(id), situacao: "pendente" }, { $set: { situacao: "aprovado", aprovadoEm: new Date() } });

  revalidatePath("/usuarios");
  revalidatePath("/");
}
