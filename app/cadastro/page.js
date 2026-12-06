import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import FormularioCadastro from "./FormularioCadastro";

export const metadata = { title: "Cadastro · Meu CRM" };

export default async function Cadastro() {
  if (await usuarioAtual()) redirect("/");

  return (
    <main className="tela-login">
      <FormularioCadastro />
    </main>
  );
}
