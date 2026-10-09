# Estatísticas & Desempenho Geral

Rota: `/dashboard/estatisticas`, pelo item existente da sidebar. A página reutiliza o shell, o header expansível no mobile, `Card`, `Select`, `Button`, `Badge`, `Table` e os skeletons do dashboard.

Ajuste visual posterior: breadcrumb e ícones decorativos dos indicadores e insights removidos. Os indicadores usam `Card.Header`/`Card.Title`, como as demais telas. Skeletons e conteúdo foram comparados novamente em 390, 768 e 1536 px, com dimensões iguais e sem overflow; lint e build passaram. Evidência em `sem-icones-medicoes.json`.

## Componentes e dados

- `app/dashboard/estatisticas/page.tsx`: composição via `Dashboard.Estatisticas`, com `Dashboard.Header` e suas actions declarados na página.
- `components/dashboard/estatisticas/index.ts`: namespace `Estatisticas`, seguindo os barrels de Arquivos e Disciplina.
- `root.tsx`: estado compartilhado do período, erro de exportação e download de CSV local. `actions.tsx`: seletor e botão utilizados no header. `content.tsx`: composição dos cards, estados e identificação do período, sem incluir o header.
- `cards.tsx`: quatro indicadores, comparativo por disciplina, distribuição de faltas, evolução das notas e insights. Cada componente recebe `data` e as propriedades compartilhadas de estados.
- `data.ts`: tipos e mocks de 2026.2, semestre anterior e curso acumulado. Substitua a propriedade `periods` de `Dashboard.Estatisticas.Root` ou a propriedade `data` dos cards na futura integração. `Dashboard.Estatisticas.Content` aceita os estados compartilhados de carregamento, vazio e erro.
- `calculations.ts`: indicadores, limiares de faltas, insights, séries cronológicas e CSV. Dados ausentes permanecem ausentes; denominadores sem base retornam “Sem dados”.

O projeto não tem uma biblioteca de gráficos instalada. Os gráficos usam SVG e os tokens `--chart-*`, sem novas dependências. A consulta de valores funciona por toque, hover e teclado nos controles de avaliações, com um painel acessível de detalhes. A tabela e o gráfico preservam rolagem horizontal restrita aos seus contêineres quando necessário. No curso acumulado, os nomes identificam o semestre e as séries de 2026.2 usam traço descontínuo.

Os status de aprovação estão explícitos nos mocks, pois não foi encontrada regra acadêmica consolidada no frontend. As avaliações e seus pesos sustentam os exemplos. “Matérias seguras” combina aprovação por nota com consumo de faltas abaixo de 60%; aprovação por nota não substitui frequência. No período atual, os totais são CR 7,4, presença 88,6%, entregas pontuais 85,7% e duas de quatro disciplinas seguras.

## Estados

Os cards aceitam `isLoading`, `error`, `isEmpty` e `emptyMessage`. É possível controlar cada grupo separadamente. Não há requisições, atrasos de carregamento, backend ou integrações externas.

Em desenvolvimento, abra `/dashboard/estatisticas?skeletons`, expanda **Estados dos cards (dev)** e selecione uma das cinco requisições de Estatísticas ou **Todos os cards**. Alterne Carregando, Conteúdo real, Vazio e Erro. O skeleton substitui todo o interior do card, com `aria-busy`, status acessível, decoração oculta e zero elementos interativos. A animação existente respeita movimento reduzido.

## Verificações

- Três períodos × dez larguras: 320, 375, 390, 640, 767, 768, 769, 1024, 1280 e 1536 px. Trinta pares de carregamento/conteúdo, oito cards por par, sem diferenças de dimensão, padding ou posição e sem overflow da página. Espaçamento entre cards de 20 px.
- Dezoito casos de vazio/erro: três períodos × 320/768/1280 px × dois estados, sem skeleton residual; oito alertas por página no estado de erro.
- Revisão visual de celular, tablet e desktop, incluindo skeletons, badges de reprovação e oito disciplinas no curso acumulado.
- Header expandido via Enter, Menu independente, Escape na sidebar, carregamento isolado da evolução, foco visível, consulta de P2 por teclado e rolagem horizontal da tabela por seta.
- Downloads reais dos três períodos: os arquivos em Downloads foram comparados integralmente com o CSV gerado a partir dos mocks. Arquivos identificam dados demonstrativos e incluem indicadores, disciplinas, avaliações, pesos, lacunas, entregas semanais e insights.
- Seis testes de cálculos e CSV, incluindo divisões por zero, notas ausentes, limiares de 60%/90%, pesos, médias e cenário sem insights.
- `npm run lint`: zero erros e três avisos preexistentes na busca da calculadora e sidebar. `npm run build`: aprovado, incluindo TypeScript e a nova rota. `git diff --check`: aprovado.

Para executar os testes isolados, compile `data.ts`, `calculations.ts` e `calculations.test.ts` com TypeScript (`--target es2021 --module commonjs --esModuleInterop --skipLibCheck --outDir ../artifacts/estatisticas/tests`) e execute `node --test ../artifacts/estatisticas/tests/calculations.test.js`.

Evidências em `../artifacts/estatisticas/`: medições, estados, interações, capturas, CSVs e compilação dos testes. O navegador integrado não informou o evento de download ao controle automatizado; os arquivos efetivamente salvos foram verificados no filesystem. Downloads dos períodos adicionais foram conferidos em abas de teste separadas.

Após a refatoração da composição, lint/build foram executados novamente e a troca dos três períodos foi conferida no desktop, além da seleção pelo header expandido em 390 px. Evidências em `arquitetura-interacoes.json` e capturas `arquitetura-*.png`.

Validação em Chromium integrado com dados locais. Aparelhos físicos, outros navegadores e preferência de movimento reduzido do sistema operacional não foram testados. Foi reutilizada a regra CSS existente de movimento reduzido. O projeto possui uma única paleta completa; nenhum segundo tema foi encontrado para validar.
