// Cria a coleção "anotacoes": o histórico de cada contato.
// Cada anotação guarda o contato a que pertence, o texto e a data em que foi escrita.
// Também passa as anotações antigas (o campo de texto dentro do contato) para a coleção nova.
// Rodar com: npm run criar-anotacoes
import { getDb } from "../lib/db.js";

const regras = {
  $jsonSchema: {
    bsonType: "object",
    required: ["contatoId", "texto", "criadoEm"],
    properties: {
      contatoId: { bsonType: "objectId", description: "o contato dono da anotação" },
      texto: { bsonType: "string", minLength: 1 },
      criadoEm: { bsonType: "date" },
    },
  },
};

const db = await getDb();

// Cria a coleção só se ela ainda não existir.
const existe = await db.listCollections({ name: "anotacoes" }).hasNext();
if (!existe) {
  await db.createCollection("anotacoes", { validator: regras });
}
const anotacoes = db.collection("anotacoes");

// Índice para buscar rápido as anotações de um contato, das mais novas para as mais antigas.
await anotacoes.createIndex({ contatoId: 1, criadoEm: -1 });

// Passa as anotações antigas para a coleção nova (usando a data de cadastro do contato).
const contatos = db.collection("contatos");
const antigos = await contatos.find({ anotacoes: { $exists: true } }).toArray();
let migradas = 0;
for (const c of antigos) {
  const texto = String(c.anotacoes ?? "").trim();
  if (texto) {
    await anotacoes.insertOne({ contatoId: c._id, texto, criadoEm: c.criadoEm ?? new Date() });
    migradas++;
  }
  await contatos.updateOne({ _id: c._id }, { $unset: { anotacoes: "" } });
}

console.log(`Coleção "anotacoes" pronta. Anotações antigas transferidas: ${migradas}.`);
process.exit(0);
