# Pontos de atenção

## Desalinhamento da documentação

- `README.md` ainda descreve um starter padrão Create Next App, enquanto `AGENTS.md` e as rotas/fontes mostram o produto Planejar.me com autenticação, onboarding e dashboard. Confirmar se o README deve ser atualizado: `[ASK USER]`.
- Metadados raiz ainda exibem título `Create Next App` e descrição gerada, em contraste com nome e telas do projeto. Confirmar o nome/descrição oficiais: `[ASK USER]`.

## Estado de integração

- `NEXT_PUBLIC_API_URL` é lido sem validação nem valor padrão em `api/client.ts`; ambiente ausente ou inválido impede formar URL de requisição. Não há arquivo de exemplo de ambiente rastreado.
- A integração backend e a especificação de contrato não estão presentes neste repositório; os hooks assumem envelope JSON e schemas específicos.
- Telas observadas usam dados estáticos de exemplo mesmo existindo hooks de API. Isso pode ser intencional durante desenvolvimento; finalidade/critério de migração: `[ASK USER]`.

## Segurança observável

- O token de autenticação é armazenado via `js-cookie`, portanto acessível a JavaScript no navegador (cookie sem flag HttpOnly pelo mecanismo client-side). `proxy.ts` verifica apenas presença do cookie; validade/autorização final precisam ser aplicadas pelo backend.
- `apiClient` remove token em 401, mas não há tratamento de renovação de sessão visível.

## Qualidade e testes

- Nenhum framework/arquivo de teste foi detectado no inventário de fonte; riscos de regressão não têm cobertura automatizada demonstrada.
- O histórico recente concentra mudanças nas telas e componentes de dashboard e nos hooks de API. Commits recentes incluem `feat(api): centralize dashboard data hooks` e `feat: add dashboard and user API integration`.

## Workspace atual

- `git status --short` reporta alterações locais em `components/dashboard/*`, `components/ui/*`, `hooks/use-auth.ts`, `hooks/use-tasks.ts`, novas rotas de dashboard e remoção de `app/dashboard/page.tsx`, entre outros arquivos. Este mapeamento descreve a árvore atual; parte dela não corresponde ao último commit.
- A skill solicitada existe apenas como `SKILL.md` nesta instalação local; seu scanner, templates e checkpoints não estão presentes. Os documentos foram preenchidos por inspeção direta e evidências listadas em cada arquivo.

## Evidências

- `README.md`
- `app/layout.tsx`
- `api/client.ts`
- `proxy.ts`
- `lib/auth/token.ts`
- `app/dashboard/visao-hoje/page.tsx`
- `app/dashboard/disciplinas/page.tsx`
- `hooks/`
- `package.json`
- `git log -- app components hooks`
- `git status --short`
