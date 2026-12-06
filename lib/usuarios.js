// Regras dos usuários do CRM.

export const PAPEIS = ["admin", "usuario"];
export const SITUACOES = ["pendente", "aprovado"];

export const MENSAGEM_USUARIO =
  "Usuário inválido. Use de 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou sublinhado.";
export const MENSAGEM_SENHA = "A senha precisa ter pelo menos 8 caracteres.";

// Devolve o usuário padronizado (minúsculo, sem espaços nas pontas) ou null se for inválido.
export function formatarUsuario(valor) {
  const usuario = String(valor ?? "").trim().toLowerCase();
  return /^[a-z0-9._-]{3,30}$/.test(usuario) ? usuario : null;
}

export function senhaValida(senha) {
  return String(senha ?? "").length >= 8;
}
