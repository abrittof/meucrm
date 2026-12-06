// Define (ou troca) o usuário e a senha do administrador.
// Rodar no terminal com: npm run definir-acesso
//
// A senha é digitada aqui (sem aparecer na tela) e só o código embaralhado
// é gravado no banco. A senha em si não fica salva em lugar nenhum.
// Também gera uma chave nova de login (SESSAO_SEGREDO): todos precisam entrar de novo.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import readline from "node:readline";
import { embaralharSenha } from "../lib/senha.js";
import { formatarUsuario, senhaValida, MENSAGEM_USUARIO, MENSAGEM_SENHA } from "../lib/usuarios.js";
import { getDb } from "../lib/db.js";

const ARQUIVO = new URL("../.env.local", import.meta.url);

function perguntar(texto, esconder = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (esconder) {
      rl._writeToOutput = (s) => {
        if (s.includes(texto)) process.stdout.write(s);
        else if (s.includes("\n") || s.includes("\r")) process.stdout.write("\n");
        else process.stdout.write("*".repeat(s.length));
      };
    }
    rl.question(texto, (resposta) => {
      rl.close();
      resolve(resposta);
    });
  });
}

const usuario = formatarUsuario(await perguntar("Usuário do admin: "));
if (!usuario) {
  console.log(`\n${MENSAGEM_USUARIO} Nada foi alterado.`);
  process.exit(1);
}

const senha = await perguntar("Senha (mínimo 8 caracteres): ", true);
if (!senhaValida(senha)) {
  console.log(`\n${MENSAGEM_SENHA} Nada foi alterado.`);
  process.exit(1);
}
const confirmacao = await perguntar("Repita a senha: ", true);
if (senha !== confirmacao) {
  console.log("\nAs senhas não são iguais. Nada foi alterado.");
  process.exit(1);
}

// Grava o admin no banco (cria se não existir, atualiza se já existir).
const db = await getDb();
const usuarios = db.collection("usuarios");
const outro = await usuarios.findOne({ usuario, papel: { $ne: "admin" } });
if (outro) {
  console.log(`\nJá existe um usuário comum chamado "${usuario}". Escolha outro nome. Nada foi alterado.`);
  process.exit(1);
}
const agora = new Date();
await usuarios.updateOne(
  { papel: "admin" },
  {
    $set: { usuario, senhaHash: embaralharSenha(senha), situacao: "aprovado" },
    $setOnInsert: { papel: "admin", criadoEm: agora, aprovadoEm: agora },
  },
  { upsert: true }
);

// Se o login do admin estava bloqueado por muitas tentativas, libera.
await db.collection("tentativas_login").deleteOne({ _id: usuario });

// Chave nova de login no .env.local.
const chave = `SESSAO_SEGREDO=${randomBytes(32).toString("hex")}`;
let conteudo = existsSync(ARQUIVO) ? readFileSync(ARQUIVO, "utf8") : "";
if (/^SESSAO_SEGREDO=.*$/m.test(conteudo)) {
  conteudo = conteudo.replace(/^SESSAO_SEGREDO=.*$/m, chave);
} else {
  conteudo = conteudo.trimEnd() + "\n\n# Chave que assina o login (gerada por: npm run definir-acesso)\n" + chave + "\n";
}
writeFileSync(ARQUIVO, conteudo);

console.log(`\nPronto. Admin "${usuario}" definido no banco, com a senha embaralhada.`);
process.exit(0);
