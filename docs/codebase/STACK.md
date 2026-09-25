# Stack

## Linguagens e runtime

- TypeScript com `strict: true`; componentes e rotas usam TSX. Há configuração para aceitar JavaScript (`allowJs: true`), mas a listagem de código-fonte não mostrou arquivos `.js` ou `.jsx`.
- Next.js 16.3.4 com App Router, React e React DOM 19.2.8.
- O container declara Node.js 24.13.0-slim. Não há arquivo `.nvmrc` ou `engines` em `package.json` para definir a versão local.

## Frameworks e estilos

- Tailwind CSS 4 via `@tailwindcss/postcss`, `tw-animate-css` e estilos globais em `app/globals.css`.
- Componentes UI seguem configuração shadcn (`components.json`) e usam primitives `@base-ui/react`.
- Formulários e validação: `@formisch/react` e Valibot 1.4.2.
- Cache de dados e mutações: SWR 2.5.1.
- Ícones: `@tabler/icons-react` 3.46.0; animação: `motion` 13.2.0.
- Utilitários de classes: `clsx`, `tailwind-merge`, `class-variance-authority` e `cn`.

## Dependências de produção

`@base-ui/react`, `@formisch/react`, `@tabler/icons-react`, `class-variance-authority`, `clsx`, `cn`, `js-cookie`, `motion`, `next`, `react`, `react-dom`, `swr`, `tailwind-merge`, `tw-animate-css` e `valibot`. Versões exatas/intervalos estão em `package.json`.

## Ferramentas de desenvolvimento

TypeScript 5, ESLint 9, `eslint-config-next` 16.3.4, Tailwind/PostCSS e CLI shadcn. Scripts declarados: `dev`, `build`, `start` e `lint` (`eslint`). Não há script de teste ou dependência de framework de testes no manifesto.

## Evidências

- `package.json`
- `tsconfig.json`
- `components.json`
- `postcss.config.mjs`
- `app/globals.css`
- `dockerfile`
