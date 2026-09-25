# Testes

## Ferramentas e comandos

- `package.json` define `npm run lint` como `eslint`, `npm run build`, `npm run dev` e `npm run start`.
- Não há dependências de Jest, Vitest, Playwright, Cypress ou Testing Library no `package.json`.
- `.gitignore` ignora `/coverage`, mas não foi encontrada configuração de testes associada.

## Localização e cobertura

- Nenhum arquivo de teste (`*.test.*`, `*.spec.*`) foi identificado pela listagem de fontes fora de dependências/artefatos gerados.
- Estratégia de mocks, cobertura ou testes end-to-end: `[TODO]`.

## Verificação de documentação

- Esta tarefa não executou lint, build ou testes; a mudança contém apenas documentação.

## Evidências

- `package.json`
- `.gitignore`
- Inventário `rg --files -g '!node_modules/**' -g '!.next/**'`
