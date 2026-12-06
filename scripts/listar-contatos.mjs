// Busca todos os contatos no banco e mostra na tela.
// Rodar com: npm run listar-contatos
import { getDb } from "../lib/db.js";

const db = await getDb();
const contatos = await db.collection("contatos").find().sort({ nome: 1 }).toArray();

console.log(`${contatos.length} contato(s) no banco:\n`);
console.table(
  contatos.map((c) => ({
    nome: c.nome,
    email: c.email,
    telefone: c.telefone,
    etapa: c.etapa,
    cadastro: c.criadoEm.toLocaleString("pt-BR"),
  }))
);

process.exit(0);
