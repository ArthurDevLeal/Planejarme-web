# Composição do calendário

A página `/dashboard/tarefas/calendario` declara `Dashboard.Header`, suas `Actions` e `Dashboard.Tarefas.Calendario.Content`, dentro de `Dashboard.Tarefas.Calendario.Root`, seguindo o mesmo padrão das estatísticas.

`root.tsx` concentra o estado e os handlers; `actions.tsx` contém o botão e o formulário de criação; `content.tsx` compõe os cards e visualizações. Os componentes especializados continuam exportados no barrel do domínio. A página não contém a lógica dos eventos.

Conferência no navegador: criação pelo modal do header, atualização da lista e dos detalhes, conclusão de tarefa, busca e troca entre mês, semana e lista. O header mobile também abriu o modal por teclado.

Foram medidos overflow e largura útil nos três modos em 320, 375, 390, 640, 767, 768, 769, 1024, 1280 e 1536 px, sem rolagem horizontal da página. A conferência visual do modal foi feita em 375 px. Evidências estão em `artifacts/calendar-architecture` na pasta raiz do workspace.

Os eventos e a data de referência continuam sendo mocks. A arquitetura não conecta o calendário ao backend nem adiciona endpoints.
