import { MongoClient } from "mongodb";

// Os dados de conexão vêm do .env.local (nunca do código).
const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME;

if (!uri || !dbName) {
  throw new Error("Preencha MONGODB_URI e MONGODB_DB_NAME no arquivo .env.local");
}

// Guarda uma única conexão e reaproveita em todas as requisições.
// Ela abre no primeiro uso e, se falhar, tenta de novo no uso seguinte.
// Em desenvolvimento, fica em "global" para não abrir uma conexão nova a cada recarga.
const client = global._mongoClient ?? new MongoClient(uri);
if (process.env.NODE_ENV !== "production") {
  global._mongoClient = client;
}

// Use "await getDb()" no servidor para acessar o banco.
export async function getDb() {
  await client.connect(); // não faz nada se já estiver conectado
  return client.db(dbName);
}
