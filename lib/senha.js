// Embaralha e confere senhas. A senha nunca é guardada como texto puro.
//
// Usa o scrypt (já vem no Node): ele mistura a senha com um "sal" aleatório e
// gera um código que não dá para desfazer. Para conferir, embaralhamos a senha
// digitada do mesmo jeito e comparamos os códigos.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const TAMANHO = 64;

// Gera o código guardado no banco. Formato: scrypt:<sal>:<código>
export function embaralharSenha(senha) {
  const sal = randomBytes(16).toString("hex");
  const codigo = scryptSync(senha, sal, TAMANHO).toString("hex");
  return `scrypt:${sal}:${codigo}`;
}

// Confere se a senha digitada bate com o código guardado.
export function senhaConfere(senha, guardado) {
  const [tipo, sal, codigo] = String(guardado ?? "").split(":");
  if (tipo !== "scrypt" || !sal || !codigo) return false;
  const esperado = Buffer.from(codigo, "hex");
  const digitado = scryptSync(String(senha), sal, esperado.length);
  return esperado.length === digitado.length && timingSafeEqual(esperado, digitado);
}

// Compara dois textos sem revelar, pelo tempo de resposta, onde eles diferem.
export function textosIguais(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
