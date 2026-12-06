# PRD — CRM

## O que é e pra quem

Um CRM simples para organizar contatos e oportunidades de negócio em um só lugar.
É feito para um profissional ou pequeno negócio que hoje controla clientes em planilhas, cadernos ou no WhatsApp e perde oportunidades por falta de acompanhamento.
O sistema mostra em que etapa cada oportunidade está, guarda o histórico de cada contato e usa IA para sugerir o próximo follow-up.

## Funcionalidades da primeira versão

- [x] Cadastro e listagem de contatos
- [x] Funil com etapas: novo, em contato, proposta, cliente
- [x] Anotações por contato
- [ ] Login de administrador
- [ ] Sistema de usuários: cadastro, aprovação pelo admin e contatos separados por usuário
- [ ] Follow-up gerado por IA
- [x] Painel com os números do funil
- [ ] Publicação na internet

## Regras das funcionalidades implementadas

### Cadastro e listagem de contatos

**Dados de cada contato**

| Campo | Obrigatório | Regra |
|---|---|---|
| Nome | Sim | Não pode ficar vazio. Até 200 caracteres. Espaços no início e no fim são removidos. |
| Email | Não | Se preenchido, precisa ser um email válido (veja abaixo). |
| Telefone | Não | Se preenchido, precisa ser um telefone brasileiro válido (veja abaixo). |
| Etapa do funil | Automático | Todo contato novo entra como "novo". Só aceita: novo, em contato, proposta, cliente. Pode ser mudada na lista (veja "Painel do funil"). |
| Anotações | Não | Ficam no histórico do contato (veja "Anotações por contato"). |
| Data de cadastro | Automático | Preenchida no momento em que o contato é salvo. |
| Dono | Automático | O usuário que cadastrou o contato. Cada usuário só vê, e só anota, os próprios contatos. |

**Regra do email**
- Formato `nome@dominio.extensao`, por exemplo `ana.ribeiro@empresa.com.br`.
- É salvo sempre em minúsculas e sem espaços.
- É recusado: sem `@` ou com mais de um, sem domínio ou sem extensão, extensão com menos de 2 letras, espaços no meio, pontos seguidos ou ponto no começo/fim.
- A regra confere o formato, não se a caixa de email existe.
- Mensagem: "Email inválido. Use o formato nome@empresa.com, por exemplo ana@empresa.com.br."

**Regra do telefone (formato brasileiro)**
- Celular: DDD + 9 dígitos começando com 9, salvo como `(11) 98765-4321`.
- Fixo: DDD + 8 dígitos começando com 2, 3, 4 ou 5, salvo como `(11) 3456-7890`.
- Pode ser digitado com ou sem máscara e com ou sem `+55`; é sempre salvo no formato padrão.
- É recusado: DDD com zero, quantidade errada de dígitos, celular sem o 9 na frente, letras.
- Mensagem: "Telefone inválido. Use DDD + número, por exemplo (11) 98765-4321 ou (11) 3456-7890."

**Comportamento da tela**
- Formulário com Nome, Email e Telefone e o botão "Salvar contato".
- As regras são conferidas no navegador e de novo no servidor, antes de gravar no banco.
- Se algo estiver errado, nada é salvo: aparece a mensagem e o campo com problema fica marcado.
- Ao salvar, o contato aparece na lista na hora, sem recarregar a página, e o formulário limpa.
- A lista mostra só os contatos de quem está conectado, com nome, email, telefone e etapa, dos mais recentes para os mais antigos.
- Os dados ficam no banco (MongoDB Atlas) e continuam lá depois de fechar e abrir o sistema.

### Anotações por contato

**O que é:** o histórico do relacionamento com cada contato. Cada contato tem as suas próprias anotações, e as de um nunca aparecem no outro. Só o dono do contato vê e escreve as anotações dele.

**Dados de cada anotação** (coleção `anotacoes` no banco)

| Campo | Regra |
|---|---|
| Contato | O contato a que a anotação pertence. Precisa ser um contato que existe. |
| Texto | Obrigatório. Espaços no início e no fim são removidos. Até 5.000 caracteres. |
| Data | Preenchida automaticamente no momento em que a anotação é salva. |

**Comportamento da tela**
- Cada contato da lista tem o botão "Anotações", com a quantidade de anotações dele.
- Clicar no botão abre, logo abaixo do contato, um campo para escrever e o histórico. Clicar de novo fecha.
- O histórico mostra as anotações das mais novas para as mais antigas, cada uma com a data em formato legível, no horário de Brasília. Exemplo: "4 de dez. de 2026 às 15:37".
- Ao clicar em "Salvar anotação", ela aparece no histórico na hora, sem recarregar a página, e o campo limpa.
- Salvar com o campo vazio é bloqueado, com a mensagem "Escreva a anotação antes de salvar."
- As anotações não podem ser editadas nem apagadas pela tela.
- As anotações ficam no banco e continuam lá depois de fechar e abrir o sistema.

### Login de administrador

**O que é:** o acesso ao CRM. Sem login, nenhuma tela e nenhum dado fica disponível. O administrador é o usuário `abrittofo`.

**Usuário e senha do admin**
- São definidos (ou trocados) no terminal com `npm run definir-acesso`, que pede o usuário, a senha e a confirmação.
- A senha nunca fica no código nem como texto puro: o banco guarda só um código embaralhado (scrypt) que não pode ser desfeito.
- Ao rodar o comando, a chave de login (`SESSAO_SEGREDO`, no `.env.local`) é trocada e todos precisam entrar de novo.

**Comportamento**
- Qualquer endereço do CRM acessado sem login leva para a tela de login. Só as telas de login e de cadastro ficam abertas.
- As funções que leem e gravam dados também conferem o login e se o usuário continua aprovado, mesmo se alguém tentar acessar sem passar pelas telas.
- Usuário ou senha errados (ou usuário que não existe): aparece "Usuário ou senha inválidos.", sem dizer qual dos dois está errado. O usuário digitado é mantido e a senha é apagada.
- Limite de tentativas: depois de 5 senhas erradas em 15 minutos, o login daquele usuário fica bloqueado até completar 15 minutos da primeira tentativa, mesmo com a senha certa. Aparece "Muitas tentativas. Tente novamente em X minutos."
- Acertar a senha antes do bloqueio zera a contagem. Rodar `npm run definir-acesso` libera o admin na hora.
- O limite vale igual para usuários que não existem, e quem já está conectado não é afetado.
- Senha certa de um cadastro ainda não aprovado: aparece "Seu cadastro ainda aguarda a aprovação do administrador."
- Usuário e senha certos, cadastro aprovado: o CRM abre.
- Já logado, quem abre a tela de login ou de cadastro vai direto para o CRM.
- O login fica guardado num cookie assinado com o id do usuário, que o JavaScript da página não consegue ler. Na internet, ele só trafega por HTTPS.
- Cada uso renova o prazo da sessão. Depois de 8 horas sem usar, é preciso entrar de novo.
- O topo mostra "Conectado como <usuário>" e o botão "Sair", que encerra a sessão e volta para a tela de login.

### Sistema de usuários

**Dados de cada usuário** (coleção `usuarios` no banco)

| Campo | Regra |
|---|---|
| Usuário | De 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou sublinhado. Salvo em minúsculas. Não pode repetir. |
| Senha | Pelo menos 8 caracteres. Guardada só embaralhada (scrypt). |
| Papel | `admin` (só o `abrittofo`) ou `usuario` (todos os outros). |
| Situação | `pendente` ao se cadastrar; `aprovado` depois que o admin aprova. |
| Datas | Data do cadastro e data da aprovação, preenchidas automaticamente. |

**Cadastro** (tela `/cadastro`, aberta a qualquer pessoa)
- Pede usuário, senha e "Repita a senha". A tela de login tem o link "Cadastre-se".
- Todo cadastro novo entra como pendente, com papel `usuario`.
- Erros: usuário fora da regra, senha curta, senhas diferentes, ou "Esse usuário já existe. Escolha outro."
- Ao enviar, aparece "Cadastro enviado", com o aviso de que é preciso aguardar a aprovação.
- Um usuário pendente não consegue entrar.

**Aprovação** (tela `/usuarios`, só para o admin)
- No topo, o admin vê os links "Contatos" e "Usuários". O link "Usuários" mostra quantos cadastros estão pendentes.
- A tela lista os cadastros "Aguardando aprovação", cada um com o botão "Aprovar", e os usuários "Com acesso".
- Ao aprovar, o usuário passa a poder entrar no sistema.
- Um usuário comum que tenta abrir `/usuarios` volta para a lista de contatos.

**Contatos por usuário**
- Cada contato pertence a quem o cadastrou.
- Cada usuário, inclusive o admin, só vê e só anota os próprios contatos.
- Os contatos que existiam antes do sistema de usuários pertencem ao admin.

### Painel do funil

**O que é:** os números do funil no topo da página inicial (`/`), a primeira tela que o usuário vê ao entrar.

**Painel**
- Mostra o total de contatos e a quantidade em cada etapa: novo, em contato, proposta e cliente.
- Cada etapa aparece com a sua cor do `design.md`. Só números, sem gráficos.
- Conta só os contatos de quem está conectado, inclusive para o admin.
- Atualiza sozinho, sem recarregar a página, quando o usuário cadastra um contato ou muda uma etapa.

**Mudança de etapa**
- Na lista, a etiqueta de etapa de cada contato é um seletor com as 4 etapas. Escolher uma já salva.
- É possível ir para qualquer etapa, para frente ou para trás.
- Cada usuário só muda a etapa dos próprios contatos.

### Segurança

- Segredos ficam só no `.env.local`. O `.gitignore` deixa fora do repositório qualquer arquivo `.env`.
- Toda função que lê ou grava dados do CRM confere o login no servidor, e cada usuário só alcança os próprios contatos.
- Os dados dos formulários são conferidos no servidor antes de salvar, mesmo que alguém pule a tela.
- Falhas inesperadas mostram só "Algo deu errado. Não foi possível concluir. Tente novamente em instantes.", com o botão "Tentar de novo". O detalhe fica no registro do servidor.

## O que NÃO entra na primeira versão

- Equipes, contatos compartilhados entre usuários ou outros níveis de permissão além de admin e usuário
- "Esqueci minha senha", recusar ou remover usuários pela tela
- Envio automático de e-mail, WhatsApp ou SMS (a IA só sugere o texto)
- Integração com outros sistemas (Google, Outlook, RD Station, planilhas etc.)
- Importação e exportação de contatos (CSV/Excel)
- Agenda, calendário, tarefas ou lembretes automáticos
- Etapas do funil personalizáveis
- Valores, produtos, orçamentos ou financeiro
- Relatórios avançados além do painel do funil
- Aplicativo de celular (só a versão web)
