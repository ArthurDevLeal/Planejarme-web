import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => { throw new Error("Unexpected request"); });
const { todayView, disciplineAverage, presence, taskStatus } = load("@/hooks/today-dashboard-data");
const { academicDate, endOfAcademicDay } = load("@/lib/academic-date");
const date = "2026-10-12";
const evaluation = (id, score, weight = 1, day = date) => ({ id, title: id, score, weight, date: `${day}T15:00:00Z`, disciplineId: "d" });
const discipline = { id: "d", name: "Algoritmos", absences: 4, gradingSystem: "ARITHMETIC", evaluations: [], schedules: [
  { id: "s", dayOfWeek: 1, startTime: null, endTime: null, attended: false },
  { id: "t", dayOfWeek: 2, startTime: "00:00", endTime: "01:00", attended: false },
] };
const task = (id, day = date, status = "PENDING") => ({ id, title: id, dueDate: `${day}T15:00:00Z`, status, disciplineId: "d", completedAt: null, updatedAt: `${date}T15:00:00Z` });
const dashboard = { user: { id: "u" }, disciplines: [discipline], tasks: [] };

test("datas usam Brasília e vencimento é 23h59, mesmo em UTC no dia seguinte", () => {
  assert.equal(academicDate(new Date("2026-10-13T02:59:00Z")), date);
  assert.equal(endOfAcademicDay(date), "2026-10-13T02:59:00.000Z");
});
test("médias simples e ponderadas ignoram avaliações sem nota e preservam nota zero", () => {
  const evaluations = [evaluation("a", 0, 1), evaluation("b", 10, 3), evaluation("c", null, 4)];
  assert.equal(disciplineAverage({ ...discipline, evaluations }), 5);
  assert.equal(disciplineAverage({ ...discipline, gradingSystem: "WEIGHTED", evaluations }), 7.5);
  assert.equal(disciplineAverage(discipline), null);
});
test("cronograma filtra hoje e distingue horário pendente de meia-noite real", () => {
  const monday = todayView(dashboard, date);
  assert.equal(monday.classes.length, 1);
  assert.equal(monday.classes[0].time, "00:00");
  assert.equal(monday.classes[0].timePending, true);
  assert.equal(todayView(dashboard, "2026-10-13").classes[0].timePending, false);
});
test("entregas incluem concluídas e avaliações com nota, limitam quatro e contam todas por dia", () => {
  const data = { ...dashboard, tasks: [task("a"), task("b", date, "COMPLETED"), task("c"), task("d"), task("e"), task("old", "2026-10-11"), task("later", "2026-10-15")],
    disciplines: [{ ...discipline, evaluations: [evaluation("assessment", 8), evaluation("tomorrow", null, 1, "2026-10-13")] }] };
  const view = todayView(data, date);
  assert.equal(view.groups[0].total, 6);
  assert.equal(view.groups[0].items.length, 4);
  assert.equal(view.groups.length, 2);
  assert.equal(view.groups[1].items[0].kind, "evaluation");
  assert.ok(view.groups.flatMap((group) => group.items).every((item) => !["old", "later"].includes(item.id)));
});
test("semana vai de hoje até sábado; o que venceu antes conta como atrasada", () => {
  const data = { ...dashboard, tasks: [task("sun", "2026-10-11"), task("sat", "2026-10-17"), task("next", "2026-10-18"), task("done", date, "COMPLETED")],
    disciplines: [{ ...discipline, evaluations: [evaluation("pending", null), evaluation("graded", 8)] }] };
  assert.equal(todayView(data, date).message, "Você tem 1 tarefa atrasada, 2 entregas e avaliações nesta semana e 1 aula hoje.");
});
test("cabeçalho omite contagens zeradas", () => {
  assert.equal(todayView({ ...dashboard, disciplines: [] }, date).message, "Tudo em dia por aqui.");
  assert.equal(todayView(dashboard, "2026-10-14").message, "Tudo em dia por aqui.");
});
test("atrasadas: só tarefas abertas vencidas antes de hoje, mais antigas primeiro", () => {
  const data = { ...dashboard, tasks: [task("b", "2026-10-11", "IN_PROGRESS"), task("a", "2026-09-12"), task("done", "2026-09-01", "COMPLETED"), task("today")] };
  const { overdue } = todayView(data, date);
  assert.deepEqual(overdue.map((item) => item.id), ["a", "b"]);
  assert.equal(overdue[0].detail, "Algoritmos · Venceu em 12/09");
  // Vence às 23h59 de Brasília: 02:59 UTC do dia seguinte ainda não é atraso.
  assert.equal(todayView({ ...dashboard, tasks: [{ ...task("late"), dueDate: endOfAcademicDay(date) }] }, date).overdue.length, 0);
});
test("sem aula hoje mostra a próxima com dia, horário, disciplina e sala", () => {
  const data = { ...dashboard, disciplines: [{ ...discipline, classroom: "Bloco A-204", schedules: [{ id: "x", dayOfWeek: 2, startTime: "19:00", endTime: "20:40" }] },
    { ...discipline, id: "e", name: "Banco de Dados", schedules: [{ id: "y", dayOfWeek: 3, startTime: "08:00", endTime: "09:40" }] }] };
  assert.equal(todayView(data, "2026-11-01").scheduleVerdict.description, "Próxima aula na terça às 19:00.");
  assert.equal(todayView(data, "2026-11-02").scheduleVerdict.description, "Próxima aula amanhã às 19:00.");
  assert.equal(todayView(data, "2026-11-03").scheduleVerdict.title, "1 aula hoje");
  assert.equal(todayView({ ...dashboard, disciplines: [] }, date).scheduleVerdict.action.record, "discipline");
});
test("presença otimista é idempotente, afeta só sua disciplina e pode ser revertida", () => {
  const original = structuredClone(dashboard);
  const checked = presence("s", true)(dashboard);
  assert.equal(checked.disciplines[0].absences, 3);
  assert.equal(presence("s", true)(checked).disciplines[0].absences, 3);
  assert.equal(presence("s", false)(checked).disciplines[0].absences, 4);
  assert.deepEqual(dashboard, original);
});
test("reabrir tarefa limpa estado de conclusão sem alterar outras tarefas", () => {
  const data = { ...dashboard, tasks: [task("a"), task("b")] };
  const completed = taskStatus("a", true)(data);
  assert.equal(completed.tasks[0].status, "COMPLETED");
  assert.equal(completed.tasks[1].status, "PENDING");
  const reopened = taskStatus("a", false)(completed);
  assert.equal(reopened.tasks[0].status, "PENDING");
  assert.equal(reopened.tasks[0].completedAt, null);
});
test("caixa de entrada não vem do dashboard: usa os materiais pendentes, como a Central de arquivos", () => {
  assert.equal("inboxFiles" in todayView({ ...dashboard, inboxItems: [{ id: "i1", title: "Aviso", type: "ANNOUNCEMENT" }] }, date), false);
});
test("semana começa hoje e veredito de aulas avisa presença e horário pendente", () => {
  const free = todayView(dashboard, "2026-10-17");
  assert.equal(free.week.length, 7);
  assert.equal(free.week[0].label, "Hoje");
  assert.equal(free.week[2].classes[0].startPending, true);
  assert.equal(free.scheduleVerdict.title, "Dia livre");
  assert.equal(free.scheduleVerdict.tone, "todo");
  assert.equal(free.scheduleVerdict.description, "Próxima aula na segunda. Algoritmos está sem horário.");
  const timed = { ...dashboard, disciplines: [{ ...discipline, schedules: [{ id: "t", dayOfWeek: 1, startTime: "19:00", endTime: "21:00", attended: false }] }] };
  assert.equal(todayView(timed, "2026-10-17").scheduleVerdict.tone, "ok");
  assert.equal(todayView(timed, date).scheduleVerdict.tone, "todo");
  assert.equal(todayView({ ...dashboard, disciplines: [{ ...timed.disciplines[0], schedules: [{ ...timed.disciplines[0].schedules[0], attended: true }] }] }, date).scheduleVerdict.description, "Presença em dia.");
});
test("veredito de tarefas mostra a próxima entrega fora da janela de 3 dias", () => {
  const verdict = todayView({ ...dashboard, tasks: [task("prova", "2026-10-20"), task("feita", "2026-10-19", "COMPLETED")] }, date).taskVerdict;
  assert.equal(verdict.description, "Próxima entrega: prova (Algoritmos), em 8 dias.");
  assert.equal(todayView(dashboard, date).taskVerdict.action.record, "task");
});
test("veredito de disciplinas prioriza faltas, depois média, nota atrasada e ausência de notas", () => {
  const withDiscipline = (extra) => todayView({ ...dashboard, user: { id: "u", passingScore: 7, maxAbsencePct: 25 }, disciplines: [{ ...discipline, absences: 0, workloadHours: 60, ...extra }] }, date).subjectVerdict;
  assert.equal(withDiscipline({ absences: 16 }).title, "Faltas acima do limite");
  assert.equal(withDiscipline({ evaluations: [evaluation("a", 5)] }).title, "Média abaixo de 7,0");
  assert.equal(withDiscipline({ evaluations: [evaluation("a", 8), evaluation("b", null, 1, "2026-10-01")] }).title, "1 avaliação sem nota");
  assert.equal(withDiscipline({}).title, "Nenhuma nota lançada");
  assert.equal(withDiscipline({ evaluations: [evaluation("a", 8)] }).tone, "ok");
});
