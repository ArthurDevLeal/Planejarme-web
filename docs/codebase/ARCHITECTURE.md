# Arquitetura

## Visão geral

Aplicação web Next.js App Router organizada por rotas em `app/` e componentes agrupados por domínio. As telas compõem componentes específicos de autenticação, onboarding e dashboard. A documentação `AGENTS.md` registra a intenção de manter regras de domínio fora de `components/ui`.

## Camadas observáveis

1. **Rotas e layouts (`app/`)**: montam telas e molduras compartilhadas. Layout raiz define idioma, fontes e toaster; os layouts de auth, steps e dashboard fornecem estrutura visual.
2. **Componentes (`components/`)**: implementam formulários, painéis e controles visuais. Existem barrels para composições de auth, steps e dashboard.
3. **Hooks (`hooks/`)**: encapsulam leitura e mutação com SWR/SWR Mutation; schemas Valibot validam entradas e respostas antes de expor os dados.
4. **Acesso a serviço (`api/`)**: `apiClient` adiciona URL base, query params e bearer token e interpreta envelopes `{success,data,message}`. `routes.ts` centraliza paths.
5. **Schemas, tipos e utilitários (`schemas/`, `types/`, `lib/`)**: definem formatos de dados, erros, datas, classes e token.

## Fluxo de dados

- Consulta: componente client chama hook → hook faz fetcher SWR → `apiClient` → backend configurado por `NEXT_PUBLIC_API_URL` → envelope JSON → Valibot valida o conteúdo → componente recebe dados/estado.
- Mutação: hook SWR Mutation valida argumentos → serializa JSON → API → valida resposta → invalida entradas SWR relacionadas ao prefixo do recurso.
- Login: `useSignIn` valida credenciais, chama `/auth/signin` sem bearer token e grava o token retornado em cookie `auth_token`. `proxy.ts` lê o cookie para proteger caminhos de dashboard.
- Logout: `useSignOut` remove cookie, limpa cache SWR e navega para `/auth/login`.

## Limites e estado atual

- Não há código de servidor/backend neste repositório. O contrato real da API e o serviço que o fornece são `[TODO]`.
- Hooks de recursos existem, mas `app/dashboard/visao-hoje/page.tsx` cria dados de exemplo localmente; `app/dashboard/disciplinas/page.tsx` também contém conteúdo estático visível.
- O estado de trabalho inclui alterações não commitadas e a remoção de `app/dashboard/page.tsx`; a arquitetura observada pode refletir trabalho em curso.

## Evidências

- `app/layout.tsx`
- `app/auth/`, `app/steps/`, `app/dashboard/`
- `components/auth/`, `components/steps/`, `components/dashboard/`
- `hooks/use-auth.ts`, `hooks/use-user.ts`, `hooks/use-tasks.ts`
- `api/client.ts`, `api/routes.ts`, `api/invalidate.ts`
- `schemas/`
- `lib/auth/token.ts`
- `proxy.ts`
- `git status --short`
