import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import FormularioLogin from "./FormularioLogin";

export const metadata = { title: "Entrar · Meu CRM" };

export default async function Login() {
  if (await usuarioAtual()) redirect("/");

  return (
    <main className="tela-login">
      <FormularioLogin />
    </main>
  );
}
