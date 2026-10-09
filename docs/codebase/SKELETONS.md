# Skeletons dos cards

Os cards de dados substituem todo o conteúdo interno durante o carregamento. O mesmo `Dashboard.Card` preserva contêiner, padding, bordas, arredondamento e container queries. Títulos, descrições, valores, ícones, progresso, campos e ações recebem placeholders estruturados, sem elementos interativos.

## Cobertura

| Área | Cards e estruturas |
| --- | --- |
| Visão hoje | Cronograma, resumo de disciplinas, entregas/avaliações e caixa de entrada |
| Disciplinas | Card completo de disciplina, frequência, notas e ações |
| Faltas | Três resumos de frequência e card de faltas por disciplina |
| Calculadora | Resumos de notas, histórico/tabela de avaliações e nota final |
| Arquivos | Documentos/PDFs, atalhos, classificação da inbox, arquivos pendentes e links de disciplinas |
| Pendências | Seções da lista e colunas Kanban, incluindo os cards de cada tarefa |
| Calendário | Mês, semana, lista/agenda e detalhes de aula, prova ou tarefa |
| Estatísticas | Indicadores, comparativo, distribuição de faltas, evolução de notas e insights; validações adicionais em `ESTATISTICAS.md` |

As 24 chaves de requisição estão em `components/dashboard/card-state.tsx`. Cards de uma mesma lista recebem o estado do grupo; cards individuais também aceitam estado próprio. Header, sidebar, busca, seletores de visualização e entrada de novos registros continuam disponíveis. Upload e onboarding são áreas de entrada do usuário, sem dados remotos a carregar neste projeto, e permanecem utilizáveis.

## Integração com APIs

Os componentes de cards e grupos aceitam `isLoading?: boolean`, `error?: string | null`, `isEmpty?: boolean` e `emptyMessage?: string`. As propriedades existentes de dados e callbacks continuam iguais. A prioridade é carregamento, erro, vazio e conteúdo.

```tsx
<Dashboard.VisaoHoje.Schedule
  classes={classes}
  isLoading={request.isLoading}
  error={request.error ? "Não foi possível carregar o cronograma." : null}
  isEmpty={!request.isLoading && !request.error && classes.length === 0}
  emptyMessage="Nenhuma aula programada."
  onToggleAttendance={onToggleAttendance}
/>
```

No calendário, `Dashboard.Tarefas.Calendario.Content`, dentro de `Root`, aceita os estados dos eventos e também `detailsLoading`/`detailsError` para a requisição de detalhes. `EventDetailsCard` aceita todos os estados diretamente. Para carregamentos posteriores, manter os dados anteriores permite que os placeholders conservem exatamente a quantidade e a quebra de linhas existentes. As estruturas sem dados usam os modelos de linhas da versão atual; a futura API deve informar a quantidade esperada ou reutilizar os dados em cache quando a resposta tiver um formato diferente.

## Preview em desenvolvimento

Execute `npm run dev` e acrescente `?skeletons` a uma página do dashboard, por exemplo `/dashboard/visao-hoje?skeletons`.

Abra **Estados dos cards (dev)** e selecione a requisição e o estado: Carregando, Conteúdo real, Vazio ou Erro. O preview começa com todos os cards carregando. Um estado passado explicitamente pelas propriedades tem precedência sobre o preview. Sem o parâmetro, os dados atuais aparecem normalmente, sem atrasos artificiais. Em produção, o parâmetro não ativa o preview.

## Acessibilidade e aparência

- Região em carregamento com `aria-busy`, status acessível por requisição e placeholders com `aria-hidden`.
- Nenhum botão, link, input, select, textarea ou `tabindex` dentro dos placeholders.
- Animação de opacidade discreta de 2 segundos. O CSS gerado aplica `animation-name: none` em `prefers-reduced-motion: reduce`.
- Uso dos tokens existentes de cor e da fonte real dos cabeçalhos. Os tamanhos das ações reutilizam `buttonSizes`, sem estilos de hover, foco ou clique.
- Grades e listas conservam `gap-5`; tabelas e calendário semanal limitam a rolagem horizontal ao próprio contêiner.

## Validação realizada

- Dez páginas em 320, 375, 390, 640, 767, 768, 769, 1024, 1280 e 1536 px: 100 comparações entre carregamento e conteúdo.
- Kanban, semana e lista em 320, 390, 768, 1280 e 1536 px: mais 15 comparações.
- Detalhes de aula e tarefa em 320, 768 e 1280 px: seis comparações adicionais. Provas estão cobertas pela matriz principal.
- Nas 121 comparações finais, altura, largura e posição dos cards coincidiram com os dados atuais; nenhuma página apresentou overflow horizontal. Nas grades verificadas, o gap foi 20 px. Todos os cards carregando tinham status, `aria-busy`, placeholders ocultos e zero controles interativos.
- Vazio e erro nas dez páginas em 320, 768 e 1280 px: 60 verificações, sem skeleton residual, com navegação disponível e alertas nos erros.
- 78 capturas de carregamento/conteúdo em 320, 768 e 1280 px, incluindo as três visões adicionais; oito capturas adicionais de detalhes de aula/tarefa e duas capturas do fim da agenda móvel. Comparativos recortados por card para revisão visual.
- Carregamento isolado de cronograma, abertura de modal e sidebar durante o carregamento, navegação sem preview e foco por teclado fora dos placeholders.
- Inclusão e remoção de avaliação local; valor editado na tabela preservado ao alternar o carregamento independente do card de nota final.
- Versão de produção servida localmente: `?skeletons` não ativou placeholders ou controles de preview.
- `npm run lint`, `npm run build`, TypeScript e `git diff --check` concluídos. Lint mantém três avisos preexistentes: dois imports sem uso na busca da calculadora e uma expressão sem efeito na sidebar.

Evidências em `../artifacts/skeletons/`: `medicoes.json`, `detalhes-eventos.json`, `estados.json`, `espacamentos.json`, `interacoes.json`, `capturas.json`, `capturas-detalhes.json` e imagens comparativas.

Os testes usaram Chromium integrado e dados simulados. As APIs futuras, persistência remota, aparelhos físicos e outros navegadores não foram testados. A regra de movimento reduzido foi inspecionada no CSS efetivamente entregue ao navegador; não foi alterada a preferência do sistema operacional. O projeto possui uma paleta definida por tokens; não foi encontrado um segundo tema completo para testar. A implementação posterior de Estatísticas e suas validações estão documentadas em `ESTATISTICAS.md`.
