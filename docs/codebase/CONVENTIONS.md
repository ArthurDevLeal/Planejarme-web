# Convenções

## Organização e composição

- Rotas/composição de páginas em `app/`; componentes visuais/domínio em `components/`; hooks em `hooks/`; validação em `schemas/`; utilitários em `lib/`; tipos compartilhados em `types/`.
- Fluxos maiores de componentes exportam composição por `index.ts` (por exemplo, `Login`, `Register`, `Dashboard` e `Steps`).
- O alias `@/*` aponta à raiz. Imports existentes usam aspas simples e duplas, então não há padrão uniforme demonstrável.

## Tipagem e validação

- TypeScript está em modo estrito (`strict: true`).
- Valibot define schemas e tipos inferidos. Os hooks validam payloads enviados e respostas recebidas com `v.parse`.
- Hooks que usam SWR e componentes que usam hooks/eventos declaram a diretiva `"use client"` (variações de aspas simples também ocorrem).

## UI e linguagem

- `components/ui` contém controles compartilhados e há convenção explícita no `AGENTS.md` para reutilizá-los.
- Ícones usam `@tabler/icons-react`, segundo `AGENTS.md`.
- Layout raiz define `lang="pt-BR"`; textos da interface encontrados são majoritariamente português brasileiro.
- ESLint usa `eslint-config-next/core-web-vitals` e `eslint-config-next/typescript`. Não foi encontrada configuração dedicada de formatter.

## Tratamento de erros

- `ApiException` guarda mensagem, status e opcionalmente `ErrorCode`.
- `apiClient` lança `ApiException` se a resposta HTTP não for OK ou o envelope tiver `success` falso; hooks expõem `error` ao consumidor.
- `[TODO]` Convenção de apresentação/log de erros não foi uniforme o suficiente para documentar além da API client.

## Evidências

- `AGENTS.md`
- `tsconfig.json`
- `eslint.config.mjs`
- `components/auth/login/index.ts`, `components/dashboard/index.ts`, `components/steps/index.ts`
- `hooks/use-tasks.ts`
- `schemas/auth-schema.ts`
- `types/api.ts`
- `app/layout.tsx`
