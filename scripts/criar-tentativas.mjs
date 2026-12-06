// Prepara a coleção "tentativas_login" para o banco apagar sozinho as contagens vencidas.
// Rodar com: npm run criar-tentativas
import { getDb } from "../lib/db.js";

const db = await getDb();
await db.collection("tentativas_login").createIndex({ expiraEm: 1 }, { expireAfterSeconds: 0 });
console.log('Coleção "tentativas_login" pronta.');
process.exit(0);
