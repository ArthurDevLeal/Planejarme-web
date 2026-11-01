# Integração das Configurações e dos Semestres

Página integrada: `/dashboard/configuracoes`.

## Organização

- `hooks/use-settings-page.ts` concentra o estado da tela: perfil, preferências acadêmicas,
  troca de senha e semestres. Ele usa `useUserDashboard` para os dados da sessão e os hooks de
  recurso `useCreateSemester`, `useSetCurrentSemester` e `useCopyDisciplines`.
- `hooks/use-semesters.ts` expõe as três mutações de semestre, seguindo o padrão dos demais
  hooks de recurso.
- `components/dashboard/configuracoes/` contém a tela: `root.tsx` (provê o contexto e escolhe a
  seção), `nav.tsx` (menu interno de seções), os painéis de perfil, segurança, preferências e
  semestres, os dois diálogos (trocar semestre e novo semestre) e `config.ts` com o estilo dos
  campos.
- A rota `app/dashboard/configuracoes/page.tsx` só compõe o cabeçalho e a tela, com
  `getTodayDashboardInitialData()` no servidor.
- O item "Configurações" do sidebar navega para a rota e o item "Sair" chama `useSignOut`.

## Comportamento integrado

- **Perfil:** nome, e-mail, telefone, curso e instituição via `PUT /users/:id` (`me`).
- **Segurança:** troca de senha com validação da senha atual no backend. A sessão atual continua
  válida (não há revogação de token).
- **Preferências acadêmicas:** média mínima (padrão 7), limite de faltas (padrão 25%) e sistema
  de notas padrão (aritmética/ponderada) via `PUT /users/:id`.
- **Semestres:** lista com o atual em destaque, troca com modal de confirmação (redireciona para
  a Visão hoje depois de trocar) e criação com nome e datas obrigatórias.
- **Cópia de disciplinas:** opcional na criação do semestre. Copia nome, professor, sala, carga
  horária e sistema de notas; os horários só entram quando o usuário marca a opção. Notas,
  faltas, presenças, tarefas e materiais não são copiados.
- O semestre anterior **não** é apagado: o usuário alterna entre os semestres quando quiser.

## Regra de datas do semestre

- `Semester.startDate` e `Semester.endDate` são obrigatórios no banco.
- A contagem de aulas/faltas de uma disciplina acontece dentro do período letivo do semestre:
  começa no início do semestre e termina na data de término (ou hoje, se antes).
- Ao criar uma disciplina, o marco `attendanceSince` de cada horário recebe o início do semestre,
  então as aulas desde o começo do período contam. Horários sem semestre mantêm o
  comportamento antigo (15 semanas a partir da criação).
- Mudar o início do semestre para uma data passada aumenta a contagem de faltas
  retroativamente. Isso é intencional.

## Endpoints

| Ação | Endpoint |
| --- | --- |
| Perfil e preferências | `PUT /users/:id` (`id = me`) |
| Troca de senha | `PATCH /users/me/password` — `{ currentPassword, newPassword }` |
| Criar semestre | `POST /semesters` — `{ name, startDate, endDate, isCurrent, userId }` |
| Trocar semestre atual | `PATCH /semesters/:id/current` |
| Copiar disciplinas | `POST /semesters/:id/copy` — `{ targetSemesterId, disciplineIds?, copySchedules? }` |
| Dados da tela | `GET /users/me/dashboard` |

Sem `disciplineIds` a cópia leva todas as disciplinas do semestre de origem; uma lista vazia é
rejeitada com 400.

## Pendências deliberadas

- **Lixeira:** o item do sidebar continua sem ação (RN16 prevê 30 dias de recuperação).
- **Exclusão de conta e exportação de dados (UC03/RN23):** sem endpoint de exportação; o
  `DELETE /users/:id` atual apaga tudo em cascata, sem carência. Precisa de decisão antes.
- **Editar e excluir semestre pela tela:** os endpoints existem, mas a interface não foi criada
  (regra 4: não criar interface sem autorização).
- **Sino de notificações e avatar do cabeçalho:** continuam com dados fixos.
- **Senha esquecida (RF02):** não integrada; o backend tem `PasswordResetToken`, mas não há rota.
- **Sistema de notas por disciplina:** as preferências valem como padrão da conta; não há editor
  por disciplina.

## Verificação

- Backend: `npm test` com `RUN_DB_TESTS=1` (68 testes, incluindo integração HTTP de cópia,
  troca de senha e janela de faltas) e `npm run typecheck`.
- Frontend: `npm run test:api` (196 testes, incluindo os contratos novos), `npx tsc --noEmit`,
  `npm run lint` e `npm run build`.
- Verificação real contra a API e o banco de dev: criação de semestre com datas, troca de
  semestre atual, cópia de duas disciplinas (com horários, faltas zeradas), troca de senha com
  senha atual errada e correta, e restauração do estado original.
- Conferência visual em 1440 px, 834 px e 390 px por captura headless com cookie de sessão.

### Observações

- O `npm run lint` mantém 5 erros anteriores em arquivos não tocados por esta integração:
  `use-arquivos-page.ts` (2), `use-calculadora-media-page.ts`, `use-estatisticas-page.ts` e
  `edit-task-dialog.tsx` (regras `react-hooks/set-state-in-effect` e
  `react-hooks/preserve-manual-memoization`, do React Compiler). As 16 advertências também são
  anteriores.
- Durante a conferência visual o Next.js reporta um mismatch de hidratação em `<body>` causado
  por um atributo `__processed_*` injetado por extensão do navegador no perfil usado para as
  capturas. Nenhum `__processed` existe no código do projeto.
