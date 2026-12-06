// Cria a coleção "usuarios" e prepara o sistema para vários usuários:
//  1. O administrador atual (ADMIN_USUARIO e ADMIN_SENHA_HASH do .env.local) vira o usuário admin no banco.
//  2. Os contatos que ainda não têm dono passam a ser do admin.
//  3. As linhas ADMIN_USUARIO e ADMIN_SENHA_HASH saem do .env.local (agora ficam no banco).
// Rodar com: npm run criar-usuarios
import { readFileSync, writeFileSync } from "node:fs";
import { getDb } from "../lib/db.js";
import { formatarUsuario } from "../lib/usuarios.js";

const regras = {
  $jsonSchema: {
    bsonType: "object",
    required: ["usuario", "senhaHash", "papel", "situacao", "criadoEm"],
    properties: {
      usuario: { bsonType: "string", pattern: "^[a-z0-9._-]{3,30}$" },
      senhaHash: { bsonType: "string", pattern: "^scrypt:" },
      papel: { enum: ["admin", "usuario"] },
      situacao: { enum: ["pendente", "aprovado"] },
      criadoEm: { bsonType: "date" },
      aprovadoEm: { bsonType: "date" },
    },
  },
};

const db = await getDb();
if (!(await db.listCollections({ name: "usuarios" }).hasNext())) {
  await db.createCollection("usuarios", { validator: regras });
}
const usuarios = db.collection("usuarios");
await usuarios.createIndex({ usuario: 1 }, { unique: true }); // não deixa repetir nome de usuário

// 1. Admin
let admin = await usuarios.findOne({ papel: "admin" });
if (!admin) {
  const usuario = formatarUsuario(process.env.ADMIN_USUARIO);
  const senhaHash = process.env.ADMIN_SENHA_HASH;
  if (!usuario || !senhaHash) {
    console.log("Não encontrei ADMIN_USUARIO e ADMIN_SENHA_HASH no .env.local. Rode npm run definir-acesso.");
    process.exit(1);
  }
  const agora = new Date();
  const r = await usuarios.insertOne({ usuario, senhaHash, papel: "admin", situacao: "aprovado", criadoEm: agora, aprovadoEm: agora });
  admin = { _id: r.insertedId, usuario };
  console.log(`Admin "${usuario}" criado no banco.`);
} else {
  console.log(`Admin "${admin.usuario}" já existe no banco.`);
}

// 2. Dono dos contatos antigos
const r = await db.collection("contatos").updateMany({ donoId: { $exists: false } }, { $set: { donoId: admin._id } });
await db.collection("contatos").createIndex({ donoId: 1, criadoEm: -1 });
console.log(`Contatos sem dono passados para "${admin.usuario}": ${r.modifiedCount}.`);

// 3. Limpa o .env.local
const arquivo = new URL("../.env.local", import.meta.url);
const antes = readFileSync(arquivo, "utf8");
const depois = antes
  .replace(/^ADMIN_USUARIO=.*\n?/m, "")
  .replace(/^ADMIN_SENHA_HASH=.*\n?/m, "")
  .replace("# Acesso do administrador (gerado por: npm run definir-acesso)", "# Chave que assina o login (gerada por: npm run definir-acesso)");
if (depois !== antes) {
  writeFileSync(arquivo, depois);
  console.log("ADMIN_USUARIO e ADMIN_SENHA_HASH removidos do .env.local (agora ficam no banco).");
}
process.exit(0);
