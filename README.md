# Planejar.me — Web

Interface do Planejar.me: disciplinas, notas, faltas, tarefas, calendário e materiais do semestre num só lugar. Consome a API REST do repositório `planejarme-api`.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, SWR e Valibot.

## Rodando localmente

1. Suba a API (veja o README da `planejarme-api`; o jeito mais rápido é `docker compose up` lá).
2. Copie as variáveis e instale:

```bash
cp .env.example .env
npm install
npm run dev
```

Abra http://localhost:3000. A conta demo do seed da API é `demo@planejarme.com`.

## Variáveis de ambiente

| Variável | Para quê |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Endereço da API (ex.: `http://localhost:3001`). Vai para o navegador, então nunca coloque segredos com esse prefixo. |

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | ESLint (precisa terminar sem erros) |
| `npm run test:api` | Testes (`node --test` em `tests/`) |

## Onde mexer

- Organização, padrões de composição e convenções: [`AGENTS.md`](AGENTS.md).
- Mapa do código, hooks da API e integrações: [`docs/codebase/`](docs/codebase).

O `dockerfile` gera a imagem de produção em modo `standalone`; a variável `NEXT_PUBLIC_API_URL` precisa existir no momento do build.
