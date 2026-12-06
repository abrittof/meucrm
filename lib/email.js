// Regra do email, usada no formulário e no servidor.
//
// Confere se o email tem um formato válido: nome@dominio.extensao
// Exemplo válido: ana.ribeiro@empresa.com.br
// Email vazio é permitido (o campo não é obrigatório).

export const MENSAGEM_EMAIL =
  "Email inválido. Use o formato nome@empresa.com, por exemplo ana@empresa.com.br.";

// Formato aceito:
//   antes do @: letras, números e . _ % + -  (sem começar/terminar com ponto e sem ".." seguidos)
//   depois do @: partes com letras, números e hífen, separadas por ponto,
//                terminando com uma extensão de pelo menos 2 letras (.com, .br, .net...)
const FORMATO =
  /^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

// Devolve o email padronizado (minúsculo, sem espaços), "" se vazio, ou null se for inválido.
export function formatarEmail(valor) {
  const email = String(valor ?? "").trim().toLowerCase();
  if (!email) return "";
  if (email.length > 254) return null;
  return FORMATO.test(email) ? email : null;
}
