# Revisão de responsividade

## Atualização: skeletons dos cards

Os cards de dados receberam estados independentes de carregamento, vazio e erro, com placeholders completos e manutenção de `gap-5`. A cobertura, a integração com `isLoading`, o preview de desenvolvimento e as validações estão em [SKELETONS.md](./SKELETONS.md). Esta atualização inclui a reprodução visual dos estados de carregamento e erro nos cards de dados simulados, complementando os limites da revisão anterior descrita abaixo.

## Atualização: header expansível no mobile

O header compartilhado agora coloca Menu e título na mesma linha abaixo de 768 px. Começa recolhido e revela descrição, ações, notificações e avatar ao acionar o título. Menu e expansão funcionam independentemente. As ações são montadas uma única vez; a navegação entre páginas reinicia o header recolhido. O desktop mantém o header completo.

A sidebar começa abaixo da linha do título, ajustando sua posição quando o título quebra linha ou a largura muda. Escape fecha a sidebar e devolve o foco ao Menu; selecionar um link também fecha o menu.

Validação específica desta atualização:

- Dez páginas do dashboard conferidas visualmente em 320, 375, 390, 640, 768, 1024, 1280 e 1536 px, além de 767/769 px. Foram 150 medições: dois estados em cinco larguras mobile e o estado desktop nas outras cinco larguras, por página. Sem overflow da página, com Menu/título alinhados e apenas uma instância de notificações.
- Páginas: visão hoje, disciplinas, calculadora, faltas, pendências, calendário e arquivos (visão geral, materiais, atalhos e inbox).
- Oito ações abriram seus modais em 320 × 568 px: novo registro, disciplina, falta, tarefa, evento, material nas duas páginas de arquivos e atalho. Testadas abertura e saída; não foram submetidos novos registros nessa atualização.
- Formulário de disciplina manteve o texto digitado e continuou aberto ao alternar entre 390 e 768 px.
- Enter/Space expandem e recolhem; foco visível de 2 px confirmado. Tab ignora controles recolhidos. Os acionadores Menu e título têm altura mínima de 48 px.
- Sidebar com título longo medida em 320, 375, 390, 640 e 767 px, com altura de viewport de 568 px: ficou abaixo do título e dentro da tela. Testadas independência da expansão, Escape e navegação para materiais com header inicialmente recolhido.
- Lint sem erros, com os mesmos três avisos preexistentes; build/TypeScript e `git diff --check` passaram.

Capturas e medições desta atualização estão em `../artifacts/header-mobile/`. A verificação foi feita no Chromium integrado; aparelhos físicos e outros navegadores não foram testados. Os botões de notificações e atualizar preservam os handlers existentes; esta alteração não acrescenta integrações para eles.

## Alterações

- Grades e listas de cards usam `gap-5` (20 px nos dois eixos), sem margens extras entre itens. A utility `card-grid` adapta colunas à largura útil; container queries consideram a barra lateral e o tamanho de cada card.
- Cabeçalhos, filtros, ações, formulários e rodapés quebram linha. Removidas larguras mínimas que impediam o uso no mobile. Textos longos podem quebrar sem ampliar a página.
- Barra lateral móvel tem rolagem interna e limite de altura. Modais, seletores e menus respeitam o viewport; formulários extensos mantêm ações acessíveis por rolagem.
- Tabelas e calendário semanal preservam os dados com rolagem horizontal restrita ao próprio contêiner, acessível por teclado.
- Controles móveis têm áreas de interação de pelo menos 44 px, campos com fonte de 16 px e foco visível. Rótulos da inbox receberam IDs únicos.
- Calendário mensal alterna entre indicações compactas com agenda do dia e títulos completos conforme o espaço disponível. Kanban passa a empilhar colunas no mobile.
- Mantidos tokens de cor, fontes, conteúdo, regras de negócio e componentes existentes. Preservadas alterações que já estavam no workspace antes desta revisão.

## Cobertura de páginas

As seguintes interfaces foram examinadas no código, medidas no navegador e conferidas visualmente nas larguras de referência de **320, 375, 390, 640, 768, 1024, 1280 e 1536 px**:

| Área | Rotas / interfaces |
| --- | --- |
| Início | `/` |
| Autenticação | Login e cadastro |
| Configuração inicial | `/steps/1`, `/steps/2`, `/steps/3` |
| Dashboard | Visão hoje, disciplinas, calculadora de média, faltas |
| Tarefas | Pendências em lista e Kanban; calendário mensal, semanal e lista |
| Arquivos | Visão geral, materiais, atalhos, inbox |
| Página ausente | Estado 404 de estatísticas |

Foram feitas **272 medições**: 17 interfaces × 16 larguras. Além das oito referências, foram medidas as transições **639/641, 767/769, 1023/1025 e 1279/1281 px**. Nas medições finais da matriz, a largura da página não excedeu o viewport e as grades `card-grid` apresentaram gap de 20 px. Calendário e inbox receberam mais 32 medições após os últimos ajustes.

Login e cadastro foram renderizados com seus componentes e layout reais em uma extensão temporária da rota de preview já existente, pois a sessão disponível redirecionava as rotas de autenticação. Essa extensão foi removida e o arquivo original restaurado, com hashes SHA-256 iguais. Não foram alterados cookies ou regras de autenticação.

## Interações e estados efetivamente exercitados

- Abertura dos sete formulários: disciplina, tarefa, avaliação, falta, material, atalho e evento. Modal compartilhado conferido nas oito referências; formulários extensos também em 320 × 568 px.
- Validação de campos vazios em tarefa, avaliação e classificação da inbox; erro de título acima do limite no calendário.
- Criação local de evento com título longo, mensagem de sucesso e presença na agenda.
- Alternância de mês/semana/lista, filtro sem resultados, conclusão de tarefa no calendário e menu contextual em 320 × 568 px.
- Alternância de lista/Kanban e média simples/ponderada; inclusão e remoção de linha de simulação da calculadora.
- Menu móvel e navegação para materiais; rolagem de tabela por teclado e indicação de foco.
- Onboarding com lista de disciplinas vazia e inclusão local de disciplina com nome longo.
- Conteúdos preenchidos, listas com vários itens, nomes longos, estados de validação, vazio e sucesso visíveis.

## Verificações e limites

- `npm run build`: compilação, TypeScript e geração de rotas concluídos.
- `npm run lint`: concluído com zero erros e três avisos preexistentes (imports `Button`/`IconSearch` não utilizados em `discipline-search.tsx` da calculadora e expressão sem efeito em `sidebar.tsx`).
- `git diff --check`: sem erros de whitespace.
- Evidências e medições: `../artifacts/responsividade-390.png`, `../artifacts/responsividade-1280.png` e `../artifacts/responsividade-medicoes.json`.

A verificação visual usou o navegador Chromium integrado com viewports simulados. Não houve testes em aparelhos físicos, Safari ou Firefox. Não foram encontrados layouts distintos por perfil de usuário no código disponível.

O projeto contém dados simulados e handlers com integração por API pendente. A criação de evento exercitada é local; não valida persistência no backend. OAuth, criação real de conta, upload remoto e operações pendentes não foram executados. Estados assíncronos de carregamento e falhas de rede foram revisados no código, mas não foram reproduzidos visualmente. Gráficos completos não puderam ser conferidos porque estatísticas ainda retorna 404; barras de progresso existentes foram revisadas nas páginas disponíveis. `/dashboard` também não possui página implementada. Esses limites não foram tratados como funcionalidades validadas.
