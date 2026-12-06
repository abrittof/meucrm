import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { exigirLogin } from "@/lib/auth";
import Topo from "./Topo";
import PainelFunil from "./PainelFunil";
import FormularioContato from "./FormularioContato";
import LinhaContato from "./LinhaContato";

export default async function Home() {
  await connection(); // sempre busca os dados atuais no banco
  const usuario = await exigirLogin(); // sem login, nada é lido do banco
  const db = await getDb();
  const contatos = await db
    .collection("contatos")
    .find({ donoId: usuario._id }) // só os contatos de quem está conectado
    .sort({ criadoEm: -1, _id: -1 }) // mais recentes primeiro
    .toArray();

  // Todas as anotações, das mais novas para as mais antigas, separadas por contato.
  const anotacoes = await db
    .collection("anotacoes")
    .find({ contatoId: { $in: contatos.map((c) => c._id) } })
    .sort({ criadoEm: -1, _id: -1 })
    .toArray();

  // O admin vê no topo quantos cadastros aguardam aprovação.
  const pendentes =
    usuario.papel === "admin" ? await db.collection("usuarios").countDocuments({ situacao: "pendente" }) : 0;
  const anotacoesPorContato = {};
  for (const a of anotacoes) {
    const chave = a.contatoId.toString();
    (anotacoesPorContato[chave] ??= []).push({
      id: a._id.toString(),
      texto: a.texto,
      criadoEm: a.criadoEm.toISOString(),
    });
  }

  return (
    <main className="container">
      <Topo
        usuario={usuario}
        pendentes={pendentes}
        titulo="Meu CRM"
        subtitulo="Seus contatos e oportunidades em um só lugar."
      />

      <PainelFunil contatos={contatos} />

      <FormularioContato />

      <section className="cartao lista">
        <div className="lista-topo">
          <h2>Contatos</h2>
          <span className="apoio">{contatos.length} no total</span>
        </div>

        {contatos.length === 0 ? (
          <p className="apoio vazio">Nenhum contato cadastrado ainda.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Etapa</th>
                <th>
                  <span className="so-leitor">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {contatos.map((c) => {
                const id = c._id.toString();
                return (
                  <LinhaContato
                    key={id}
                    contato={{ id, nome: c.nome, email: c.email, telefone: c.telefone, etapa: c.etapa }}
                    anotacoes={anotacoesPorContato[id] ?? []}
                  />
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
