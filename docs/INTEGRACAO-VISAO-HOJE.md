# Integração da Visão hoje

Página integrada: `/dashboard/visao-hoje`.

## Organização

- `hooks/use-today-dashboard.ts` centraliza os estados da tela, abertura do novo registro, funções de cadastro, presença, conclusão/reabertura de tarefas, `useOptimistic`, operações em andamento, erros e toasts. Reutiliza os hooks de API existentes e está exportado em `hooks/index.ts`.
- `hooks/today-dashboard-data.ts` reúne as transformações puras usadas pelo hook: agrupamento, contadores, médias e projeções dos dados.
- `components/dashboard/visao-hoje/content.tsx` apenas consome o hook e compõe os componentes existentes.
- `lib/server/today-dashboard.ts` prepara os dados iniciais no servidor, com o cookie da sessão, `cache: no-store` e validação do contrato. A rota apenas compõe esse resultado. O token não é enviado nas props para o navegador.
- Os formulários existentes recebem as ações por `RecordIntegrationContext`, limitado a esta tela. Os demais consumidores dos formulários mantêm seu comportamento anterior.

## Comportamento integrado

- Somente dados do usuário autenticado nas rotas de usuários, disciplinas, tarefas, avaliações e horários utilizadas pela integração. Login e cadastro de usuário continuam públicos.
- Cronograma de hoje no fuso `America/Sao_Paulo`, com presença por horário e data. Ausência de presença conta como falta. O total anterior de faltas é preservado; a contagem das aulas existentes começa em 12/10/2026, data da migration aplicada, sem exigir acesso diário ao dashboard. Novos horários começam na data de criação.
- Disciplina criada com os dias selecionados, mas sem início/fim definidos: `00:00` e alerta de horário pendente.
- Média simples para `ARITHMETIC`, ponderada para `WEIGHTED`, considerando apenas avaliações com nota; uma casa decimal e “Sem notas” quando necessário. Faltas em quantidade de aulas.
- Entregas de hoje e dos próximos dois dias: até quatro itens por dia, com o total no título. Tarefas concluídas continuam disponíveis para reabertura. Avaliações são apenas exibidas.
- Cabeçalho conta tarefas pendentes e avaliações sem nota da semana iniciada no domingo; o domingo seguinte é exclusivo.
- Cadastro de tarefa com a data escolhida, vencimento às 23h59 de Brasília, dificuldade convertida em prioridade e status inicial `PENDING`.
- Cadastro de nota de 0 a 10, peso positivo ou padrão 1, com data do envio.
- Atualização imediata com `useOptimistic`. Falhas removem apenas a operação que falhou, exibem toast e preservam os valores do formulário. Ações simultâneas em registros diferentes são permitidas; o mesmo registro fica protegido contra envios sobrepostos.
- Sessão inválida redireciona ao login e remove o cookie inválido.

## Endpoints

| Ação | Endpoint |
| --- | --- |
| Dashboard da sessão, inclusive SSR | `GET /users/me/dashboard` |
| Revalidação pelo hook existente | `GET /users/:userId/dashboard` |
| Presença de hoje, estado desejado idempotente | `PATCH /schedules/:id/attendance`, corpo `{ attended: boolean }` |
| Concluir tarefa | `PATCH /tasks/:id/complete` |
| Reabrir tarefa | `PUT /tasks/:id`, corpo `{ status: "PENDING" }`; limpa `completedAt` |
| Criar tarefa, nota e disciplina | `POST /tasks`, `POST /evaluations`, `POST /disciplines` |

Controllers validam a entrada, services cuidam da autorização e persistência. Arquivos de rotas apenas registram endpoints e middleware.

## Pendências deliberadas

- Caixa de entrada e qualquer operação com seus arquivos: sem integração e sem alterações nos componentes/fluxos desse domínio. O card conserva seus dados demonstrativos.
- Cadastro e upload de materiais: mantidos para uma etapa posterior.
- Avatar da API e sino de notificações: não integrados nesta etapa.
- Definição/edição dos horários pendentes no calendário: o aviso e a navegação existem, mas a integração dessa página será feita separadamente.
- Edição, exclusão e filtros manuais: não foram criadas novas interfaces na Visão hoje. Os destinos de navegação mantêm suas implementações atuais, a serem integradas uma página por vez.
- Histórico local de migrations: já havia diretórios antigos vazios. A migration nova foi aplicada usando uma cópia temporária apenas dos arquivos disponíveis, preservando o histórico do banco. Restaurar os arquivos antigos antes de usar o fluxo normal de migrations.

## Verificação

- Frontend: `npm run lint`, `npm run test:api`, `npm run build` e TypeScript.
- Backend: `npm test`, `npm run typecheck`, `npm run build`; teste de persistência e propriedade no banco com `$env:RUN_DB_TESTS='1'; npm test`.
- Testes no navegador com conta temporária: cadastro dos três tipos, média atualizada, marcações simultâneas, persistência após recarga, erro de API com reversão e preservação dos campos. Dados temporários removidos ao encerrar a verificação.
- HTML autenticado da página confirmado com dados reais e sem skeletons na carga inicial.
- Há três avisos de lint anteriores, fora dos arquivos integrados. O build do backend mantém o aviso anterior do bundler sobre `import.meta` no cliente Prisma.
