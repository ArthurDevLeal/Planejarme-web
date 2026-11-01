# Integrações

## API HTTP

- `api/client.ts` usa `fetch` e `NEXT_PUBLIC_API_URL` como base. Não há fallback codificado.
- O envelope esperado é `{ success, data, message }`; paths estão em `api/routes.ts` para autenticação, usuários, disciplinas, avaliações, agendas, materiais, tarefas, caixa de entrada e notificações.
- Requisições autenticadas enviam `Authorization: Bearer <token>`; `skipAuth` desativa o header.
- Método HTTP e contrato remoto são definidos nos hooks e rotas; especificação do backend: `[TODO]`.

## Autenticação

- Login usa endpoint `/auth/signin`, valida a resposta `token` e grava `auth_token` com `js-cookie` por sete dias, `sameSite: strict` e `secure` em produção.
- `proxy.ts` usa cookie `auth_token` para redirecionar usuários sem token do dashboard e usuários com token das páginas de login/cadastro.
- `apiClient` remove o cookie ao receber status HTTP 401.
- `[TODO]` Não foi encontrado fluxo de OAuth implementado contra um provedor; os componentes têm nomenclatura OAuth, mas a integração externa não é comprovada.

## Dados e cache

- SWR fornece cache de consultas e SWR Mutation fornece ações de criação, atualização e remoção. `api/invalidate.ts` invalida entradas por prefixo.
- Não há driver/biblioteca de banco de dados no manifesto do frontend. Persistência é responsabilidade de serviço externo `[TODO]`.

## Semestres e configurações

- A tela `/dashboard/configuracoes` usa `PUT /users/:id`, `PATCH /users/me/password`,
  `POST /semesters`, `PATCH /semesters/:id/current` e `POST /semesters/:id/copy`.
- Detalhes de comportamento, regra de datas e pendências: `docs/INTEGRACAO-CONFIGURACOES.md`.
- O histórico de migrations do backend foi squashado em um baseline; ver
  `planejarme-api/prisma/migrations/README.md`.

## Configuração e deploy

- Código referencia `NEXT_PUBLIC_API_URL`. `.env` existe localmente e é ignorado por Git; seus valores não foram lidos nem incluídos nesta documentação. Não existe `.env.example`/`.env.template` listado.
- `next.config.ts` ativa `output: "standalone"`; `dockerfile` usa build multi-stage e inicia `server.js` como usuário `node` na porta 3000.
- Plataforma CI/CD: `[TODO]` (nenhuma configuração de pipeline encontrada na raiz listada).

## Evidências

- `api/client.ts`
- `api/routes.ts`
- `api/invalidate.ts`
- `hooks/use-auth.ts`
- `lib/auth/token.ts`
- `proxy.ts`
- `package.json`
- `.gitignore`
- `next.config.ts`
- `dockerfile`
