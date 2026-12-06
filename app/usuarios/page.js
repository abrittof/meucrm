import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";
import Topo from "../Topo";
import { aprovarUsuario } from "./actions";

export const metadata = { title: "Usuários · Meu CRM" };

const formatoData = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export default async function Usuarios() {
  await connection();
  const admin = await exigirAdmin(); // só o admin vê esta página

  const db = await getDb();
  const todos = await db
    .collection("usuarios")
    .find({}, { projection: { senhaHash: 0 } })
    .sort({ criadoEm: -1 })
    .toArray();
  const pendentes = todos.filter((u) => u.situacao === "pendente");
  const aprovados = todos.filter((u) => u.situacao === "aprovado");

  return (
    <main className="container">
      <Topo
        usuario={admin}
        pendentes={pendentes.length}
        titulo="Usuários"
        subtitulo="Aprove os cadastros para liberar o acesso ao CRM."
      />

      <section className="cartao lista">
        <div className="lista-topo">
          <h2>Aguardando aprovação</h2>
          <span className="apoio">{pendentes.length} pendente(s)</span>
        </div>
        {pendentes.length === 0 ? (
          <p className="apoio vazio">Nenhum cadastro aguardando aprovação.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Usuário</th>
                <th>Cadastro em</th>
                <th>
                  <span className="so-leitor">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pendentes.map((u) => (
                <tr key={u._id.toString()}>
                  <td className="nome">{u.usuario}</td>
                  <td>{formatoData.format(u.criadoEm)}</td>
                  <td className="acoes">
                    <form action={aprovarUsuario}>
                      <input type="hidden" name="id" value={u._id.toString()} />
                      <button type="submit" className="botao botao-pequeno">
                        Aprovar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="cartao lista">
        <div className="lista-topo">
          <h2>Com acesso</h2>
          <span className="apoio">{aprovados.length} aprovado(s)</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Usuário</th>
              <th>Papel</th>
              <th>Aprovado em</th>
            </tr>
          </thead>
          <tbody>
            {aprovados.map((u) => (
              <tr key={u._id.toString()}>
                <td className="nome">{u.usuario}</td>
                <td>{u.papel === "admin" ? "Administrador" : "Usuário"}</td>
                <td>{u.aprovadoEm ? formatoData.format(u.aprovadoEm) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
