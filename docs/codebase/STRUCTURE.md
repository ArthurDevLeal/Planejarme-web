# Estrutura

## Diretórios principais

- `app/`: rotas e layouts do App Router; inclui raiz, autenticação, onboarding e dashboard.
- `components/`: componentes por domínio em `auth/`, `dashboard/` e `steps/`; `ui/` contém controles compartilhados.
- `hooks/`: hooks client-side para autenticação e operações de usuário/recursos da API.
- `api/`: cliente HTTP, catálogo de rotas e invalidação do cache SWR.
- `schemas/`: schemas Valibot para recursos e formulários.
- `lib/`: helpers gerais e persistência local do token em `lib/auth/`.
- `types/`: tipos compartilhados de API e React.
- `public/`: SVGs estáticos padrão do Next/Vercel e favicon em `app/`.

## Rotas identificadas

- `/`: página inicial simples com o componente Logo.
- `/auth/login` e `/auth/register`: fluxos de autenticação.
- `/steps/1`, `/steps/2` e `/steps/3`: configuração inicial, cadastro de disciplinas e atalhos opcionais.
- `/dashboard/visao-hoje` e `/dashboard/disciplinas`: dashboard e tela de disciplinas.
- `app/dashboard/layout.tsx` aplica a sidebar de dashboard. A rota `/dashboard` não tem página fonte na árvore atual; existe um arquivo `app/dashboard/page.tsx` removido no estado de trabalho (`git status`).

## Arquivos-chave

- `app/layout.tsx`: layout raiz, fontes, metadados e toaster.
- `proxy.ts`: encaminhamento/controle de acesso baseado em cookie para rotas.
- `api/client.ts`, `api/routes.ts`, `api/invalidate.ts`: comunicação com backend e cache.
- `hooks/use-*.ts`: consultas e mutações de domínio.
- `schemas/*.ts`: validação de payloads.
- `AGENTS.md`: convenções locais do projeto e regras de trabalho.

## Alias

`@/*` resolve para a raiz do repositório, conforme `tsconfig.json`.

## Evidências

- `app/`
- `components/`
- `hooks/`
- `api/`
- `schemas/`
- `lib/`
- `types/`
- `tsconfig.json`
- `git status --short`
