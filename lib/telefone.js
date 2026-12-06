// Regra do telefone brasileiro, usada no formulário e no servidor.
//
// Aceita o número digitado com ou sem máscara, com ou sem +55:
//   celular: DDD + 9 dígitos começando com 9  -> (11) 98765-4321
//   fixo:    DDD + 8 dígitos começando com 2 a 5 -> (11) 3456-7890
// Telefone vazio é permitido (o campo não é obrigatório).

export const MENSAGEM_TELEFONE =
  "Telefone inválido. Use DDD + número, por exemplo (11) 98765-4321 ou (11) 3456-7890.";

// Devolve o telefone no formato padrão, "" se vazio, ou null se for inválido.
export function formatarTelefone(valor) {
  const texto = String(valor ?? "").trim();
  if (!texto) return "";

  // Só são aceitos números e os símbolos comuns de telefone: + ( ) - e espaço.
  if (!/^[\d\s()+\-.]+$/.test(texto)) return null;

  let digitos = texto.replace(/\D/g, "");

  // Tira o código do país (55) se veio junto.
  if (digitos.length >= 12 && digitos.startsWith("55")) digitos = digitos.slice(2);

  const ddd = digitos.slice(0, 2);
  const numero = digitos.slice(2);

  if (!/^[1-9]{2}$/.test(ddd)) return null;

  if (/^9\d{8}$/.test(numero)) return `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;
  if (/^[2-5]\d{7}$/.test(numero)) return `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}`;

  return null;
}
