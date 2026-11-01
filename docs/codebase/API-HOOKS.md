# API, contratos e hooks

As telas devem acessar dados pelos hooks de `@/hooks`. Os tipos de entrada e saída podem ser importados de `@/types/models`; são derivados dos schemas Valibot, sem interfaces duplicadas.

## Camadas

- `api/routes.ts`: endereços do backend; identificadores são codificados como um segmento da URL.
- `api/client.ts`: transporte, token, headers, envelope da resposta e erros HTTP/conexão.
- `api/request.ts`: validação central dos payloads e das respostas. Inputs inválidos geram `ApiException` com `INVALID_DATA`; respostas incompatíveis geram `INVALID_RESPONSE`.
- `api/resources.ts`: operações tipadas por recurso, com métodos e schemas correspondentes aos controllers do backend.
- `api/invalidate.ts`: dependências entre recursos e dashboard, incluindo efeitos da exclusão de disciplinas.
- `hooks/use-api.ts`: configuração comum de consultas e mutações, erros tipados, retries limitados e cache do `SWRConfig` ativo.
- `hooks/use-*.ts`: API de consumo das telas, mantendo os nomes existentes e os estados de cada operação.

Não faça `fetch`, parse de envelope, montagem de URLs ou invalidação manual nos componentes. Não copie tipos dos mocks para os contratos da API. Os modelos visuais podem ter campos derivados e devem ser adaptados no componente responsável pelo domínio.

## Recursos disponíveis

| Área | Consultas | Mutações |
| --- | --- | --- |
| Autenticação | — | `useSignIn`, `useSignOut` |
| Usuário | `useUser`, `useUserDashboard` | criar, atualizar, excluir, `useChangePassword` |
| Semestres | — | `useCreateSemester`, `useSetCurrentSemester`, `useCopyDisciplines` |
| Disciplinas | `useDisciplines`, `useDiscipline` | criar, atualizar, excluir |
| Avaliações | `useEvaluations`, `useEvaluation`, `useEvaluationSummary` | criar, atualizar, excluir |
| Tarefas | `useTasks`, `usePendingTasks`, `useTask` | criar, atualizar, excluir, `useCompleteTask` |
| Horários | `useSchedulesByUser`, `useSchedulesByDiscipline`, `useSchedule` | criar, atualizar, excluir |
| Materiais | `useMaterialsByUser`, `useMaterialsByDiscipline`, `useMaterial` | criar, atualizar, excluir |
| Caixa de entrada | `useInboxItems`, `useInboxItem` | criar, atualizar, excluir |
| Notificações | `useNotifications`, `useUnreadNotifications`, `useNotification` | criar, atualizar, excluir, `useMarkNotificationAsRead` |

Todas as consultas retornam o dado do domínio, `error`, `isLoading`, `isValidating` e `refetch`. Sem identificador, a consulta fica desativada; `undefined` não significa uma lista vazia. As mutações retornam o acionador, a flag de progresso, `error`, `reset` e, quando aplicável, o registro retornado. Exclusões validam o retorno `null`. Não há cache otimista automático.

```tsx
const { tasks, isLoading, error, refetch } = usePendingTasks(userId);
const { completeTask, isCompleting } = useCompleteTask(taskId);

// Em um handler async com tratamento de erro:
await completeTask();
// Listas de tarefas e dashboard são revalidados pelo hook.
```

O login e o logout limpam o cache do provider ativo. Erros 400/401/403/404/409/422/429 e respostas incompatíveis não entram em retries automáticos. Falhas transitórias têm até duas novas tentativas. Uma falha de revalidação não transforma uma gravação já concluída em erro de gravação.

## Compatibilidade conferida

- URLs e métodos das nove famílias de rotas; POST para criação, PUT para atualização, DELETE para exclusão e PATCH para concluir tarefa/marcar notificação.
- Peso de avaliação estritamente maior que zero, datas válidas e números finitos antes de enviar.
- Valores nullable distintos de campos opcionais e datas serializadas em ISO nas respostas.
- Configurações obrigatórias e `updatedAt` do usuário.
- Avaliações incluídas nas disciplinas do dashboard, sem descartá-las no parse.
- Autenticação e cadastro públicos não enviam o token de uma sessão anterior.
- Erros atuais e novos do backend têm mensagens em português. Detalhes de validação são identificados por campo.

O backend aceita coerção de alguns números e datas; os hooks usam inputs tipados com números e strings de data. Essa restrição evita enviar valores ambíguos. A validação dos formulários pode ser mais restritiva por regras de apresentação.

## Limitações para conectar todas as telas

A migração dos componentes que ainda usam mocks não faz parte desta revisão dos contratos. Login e cadastro já consomem os hooks reais. O dashboard continua com seus dados e handlers locais até que cada domínio seja conectado.

- O login retorna somente um token. Não existe `/auth/me`; o identificador do usuário vem de
  `GET /users/me/dashboard`, que retorna `user`, `semesters` e `currentSemesterId`. As telas de
  configurações e de onboarding usam esses dados em vez de uma rota de sessão dedicada.
- Não há endpoints próprios de estatísticas, semestres, calendário unificado, recorrência, upload de arquivos, atalhos ou classificação/movimentação da caixa de entrada. Calendário e estatísticas podem combinar os dados disponíveis, mas os controles sem equivalente precisam de decisão de contrato antes da integração.
- `useDisciplines` recebe horários e materiais, mas não avaliações. Use `useEvaluations`/`useEvaluationSummary` ou o dashboard agregado quando precisar das notas.
- Marcar uma tarefa como concluída tem endpoint próprio. A atualização genérica de status não limpa `completedAt` no backend; isso precisa ser considerado ao implementar reabertura.
- As rotas CRUD atuais não aplicam `AuthMiddleware`; esta revisão não adiciona regras de autorização.

## Validação

`npm run test:api`: 126 testes de erros, schemas, payloads, respostas, métodos, cache e configuração dos hooks. As entradas são comparadas com os schemas Zod reais do backend. As respostas usam fixtures no formato dos modelos e services; `fetch` e SWR são isolados nos testes do frontend.

Backend: 37 testes, incluindo HTTP nas nove rotas de criação com dados inválidos, autenticação e normalização de erros. Casos do Prisma usam erros simulados; não houve escrita nem teste de CRUD completo em banco real.

Também foram executados TypeScript, build do frontend/backend e lint do frontend. A API não possui script de lint. Os três avisos anteriores do lint estão em `discipline-search.tsx` e `sidebar.tsx`.

Conferência real: POST de autenticação com corpo inválido retornou 400 e detalhes em português na API local. No navegador a 375 px, a senha curta foi bloqueada antes do envio, e o login de uma conta inexistente mostrou a mensagem em português com o ícone de erro do toast. Não foi testado login bem-sucedido com uma conta real.
