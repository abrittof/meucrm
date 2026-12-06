// Limite de tentativas de login, para ninguém ficar testando senhas sem parar.
// A contagem é por usuário e fica no banco (coleção "tentativas_login").
import { getDb } from "./db.js";

export const MAXIMO_TENTATIVAS = 5;
export const PRAZO_MINUTOS = 15;

// Conta mais uma tentativa ANTES de conferir a senha, numa única operação do banco.
// Assim, muitas tentativas ao mesmo tempo também são contadas uma a uma.
// Devolve 0 se pode tentar, ou quantos minutos faltam para liberar.
export async function registrarTentativa(usuario) {
  const db = await getDb();
  const dentroDoPrazo = { $gt: ["$expiraEm", "$$NOW"] };
  const registro = await db.collection("tentativas_login").findOneAndUpdate(
    { _id: usuario },
    [
      {
        $set: {
          tentativas: { $cond: [dentroDoPrazo, { $add: ["$tentativas", 1] }, 1] },
          expiraEm: { $cond: [dentroDoPrazo, "$expiraEm", { $add: ["$$NOW", PRAZO_MINUTOS * 60 * 1000] }] },
        },
      },
    ],
    { upsert: true, returnDocument: "after" }
  );
  if (registro.tentativas <= MAXIMO_TENTATIVAS) return 0;
  const faltam = Math.ceil((registro.expiraEm - Date.now()) / 60000);
  return Math.min(PRAZO_MINUTOS, Math.max(1, faltam)); // sempre entre 1 e 15
}

// Zera a contagem quando a senha está certa.
export async function limparTentativas(usuario) {
  const db = await getDb();
  await db.collection("tentativas_login").deleteOne({ _id: usuario });
}
