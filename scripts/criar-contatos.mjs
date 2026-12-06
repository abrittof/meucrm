// Cria a coleção "contatos" com suas regras e insere 3 contatos de exemplo.
// Rodar com: npm run criar-contatos
// As anotações ficam em outra coleção (veja scripts/criar-anotacoes.mjs).
import { getDb } from "../lib/db.js";

const ETAPAS = ["novo", "em contato", "proposta", "cliente"];

// Regras que o próprio banco confere a cada contato salvo.
const regras = {
  $jsonSchema: {
    bsonType: "object",
    required: ["nome", "etapa", "criadoEm"],
    properties: {
      nome: { bsonType: "string", minLength: 1, description: "obrigatório" },
      email: { bsonType: "string" },
      telefone: { bsonType: "string" },
      etapa: { enum: ETAPAS, description: "uma das 4 etapas do funil" },
      criadoEm: { bsonType: "date" },
    },
  },
};

const db = await getDb();

// Cria a coleção só se ela ainda não existir.
const existe = await db.listCollections({ name: "contatos" }).hasNext();
if (!existe) {
  await db.createCollection("contatos", { validator: regras });
}
const contatos = db.collection("contatos");

// Só insere os exemplos se a coleção estiver vazia (pode rodar de novo sem duplicar).
if ((await contatos.countDocuments()) === 0) {
  const admin = await db.collection("usuarios").findOne({ papel: "admin" });
  const donoId = admin?._id; // os exemplos pertencem ao admin
  const agora = new Date();
  await contatos.insertMany([
    { donoId, nome: "Ana Ribeiro", email: "ana.ribeiro@exemplo.com", telefone: "(11) 98765-4321", etapa: "novo", criadoEm: agora },
    { donoId, nome: "Bruno Carvalho", email: "bruno@padariacarvalho.com.br", telefone: "(21) 99876-5432", etapa: "em contato", criadoEm: agora },
    { donoId, nome: "Carla Mendes", email: "carla.mendes@exemplo.com", telefone: "(31) 97654-3210", etapa: "proposta", criadoEm: agora },
  ]);
  console.log("Coleção pronta e 3 contatos de exemplo inseridos.");
} else {
  console.log("Coleção pronta. Ela já tinha contatos, então os exemplos não foram inseridos de novo.");
}

process.exit(0);
