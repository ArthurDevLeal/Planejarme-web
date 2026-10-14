import { academicDate, shiftDate, weekday } from "@/lib/academic-date";
import { calculateAbsenceLimit } from "@/lib/absence-rules";
import { disciplineAverage } from "@/hooks/today-dashboard-data";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import type { Task } from "@/schemas/dashboard/task-schema";
import type {
  ApprovalStatus,
  Assessment,
  StatisticsPeriod,
  StatisticsSubject,
} from "@/components/dashboard/estatisticas/data";

/**
 * RN01 — Cálculo do status de aprovação de uma disciplina:
 * - "Já aprovado": a média atual acumulada já garante pontuação final >= passingScore,
 *   mesmo obtendo 0 em todas as avaliações restantes.
 * - "Matematicamente reprovado": mesmo com nota máxima (10) em todas as avaliações restantes,
 *   a nota final não atinge passingScore.
 * - "Nota necessária": há avaliações pendentes e a aprovação continua matematicamente possível.
 */
export function calculateApprovalStatus(
  discipline: Discipline,
  passingScore = 7.0,
): ApprovalStatus {
  const evaluations = discipline.evaluations ?? [];
  if (evaluations.length === 0) return "Nota necessária";

  const isArithmetic = discipline.gradingSystem === "ARITHMETIC";
  const graded = evaluations.filter((e) => e.score !== null);
  const pending = evaluations.filter((e) => e.score === null);

  if (isArithmetic) {
    const totalCount = evaluations.length;
    const gradedSum = graded.reduce((sum, e) => sum + (e.score ?? 0), 0);
    const pendingCount = pending.length;

    const minFinalGrade = gradedSum / totalCount;
    const maxFinalGrade = (gradedSum + pendingCount * 10) / totalCount;

    if (minFinalGrade >= passingScore) return "Já aprovado";
    if (maxFinalGrade < passingScore) return "Matematicamente reprovado";
    return "Nota necessária";
  }

  // Média ponderada
  const totalWeight = evaluations.reduce((sum, e) => sum + Math.max(0, e.weight), 0);
  if (totalWeight <= 0) return "Nota necessária";

  const pendingWeight = pending.reduce((sum, e) => sum + Math.max(0, e.weight), 0);
  const gradedWeightedSum = graded.reduce(
    (sum, e) => sum + (e.score ?? 0) * Math.max(0, e.weight),
    0,
  );

  const minFinalGrade = gradedWeightedSum / totalWeight;
  const maxFinalGrade = (gradedWeightedSum + pendingWeight * 10) / totalWeight;

  if (minFinalGrade >= passingScore) return "Já aprovado";
  if (maxFinalGrade < passingScore) return "Matematicamente reprovado";
  return "Nota necessária";
}

/**
 * RN02 — Pontualidade de Tarefas:
 * - No prazo: concluída com completedAt <= dueDate, ou pendente com dueDate >= today.
 * - Atrasada: concluída com completedAt > dueDate, ou pendente com dueDate < today.
 */
export function isTaskLate(task: Task, todayDateStr: string): boolean {
  const dueDay = task.dueDate.slice(0, 10);
  if (task.status === "COMPLETED") {
    if (!task.completedAt) return false;
    const completedDay = task.completedAt.slice(0, 10);
    return completedDay > dueDay;
  }
  return dueDay < todayDateStr;
}

export function isTaskOnTime(task: Task, todayDateStr: string): boolean {
  return !isTaskLate(task, todayDateStr);
}

/**
 * RN03 — Consolidação de Entregas Semanais e Semestrais:
 */
export function calculateDeliveries(tasks: Task[], todayDateStr: string) {
  const currentWeekStart = shiftDate(todayDateStr, -weekday(todayDateStr));
  const currentWeekEnd = shiftDate(currentWeekStart, 7);
  const previousWeekStart = shiftDate(currentWeekStart, -7);
  const previousWeekEnd = currentWeekStart;

  let totalOnTime = 0;
  let totalLate = 0;
  let curOnTime = 0;
  let curLate = 0;
  let prevOnTime = 0;
  let prevLate = 0;

  for (const task of tasks) {
    const late = isTaskLate(task, todayDateStr);
    if (late) totalLate++;
    else totalOnTime++;

    const taskDate = (
      task.status === "COMPLETED" && task.completedAt
        ? task.completedAt
        : task.dueDate
    ).slice(0, 10);

    if (taskDate >= currentWeekStart && taskDate < currentWeekEnd) {
      if (late) curLate++;
      else curOnTime++;
    } else if (taskDate >= previousWeekStart && taskDate < previousWeekEnd) {
      if (late) prevLate++;
      else prevOnTime++;
    }
  }

  return {
    onTime: totalOnTime,
    late: totalLate,
    previousWeek: { onTime: prevOnTime, late: prevLate },
    currentWeek: { onTime: curOnTime, late: curLate },
  };
}

/**
 * Converte os dados do dashboard em StatisticsPeriod para alimentação dos componentes de análise.
 */
export function buildStatisticsPeriodFromDashboard(
  dashboard: Dashboard,
  periodId?: string,
  periodLabel?: string,
): StatisticsPeriod {
  const today = dashboard.today ?? academicDate();
  const passingScore = dashboard.user?.passingScore ?? 7.0;
  const maxAbsencePct = dashboard.user?.maxAbsencePct ?? 25;

  const subjects: StatisticsSubject[] = (dashboard.disciplines ?? []).map((discipline) => {
    const avg = disciplineAverage(discipline);
    const limit = calculateAbsenceLimit(discipline.workloadHours, maxAbsencePct);
    const approval = calculateApprovalStatus(discipline, passingScore);
    const assessments: Assessment[] = (discipline.evaluations ?? []).map((ev) => ({
      label: ev.title,
      date: ev.date.slice(0, 10),
      weight: ev.weight,
      grade: ev.score,
    }));

    return {
      id: discipline.id,
      name: discipline.name,
      average: avg,
      hours: discipline.workloadHours,
      absenceHours: discipline.absences,
      absenceLimit: limit,
      approval,
      assessments,
    };
  });

  const deliveries = calculateDeliveries(dashboard.tasks ?? [], today);

  const id = periodId ?? dashboard.currentSemesterId ?? "current";
  const label =
    periodLabel ??
    (dashboard.currentSemesterName
      ? `Semestre Atual (${dashboard.currentSemesterName})`
      : "Semestre Atual");

  return {
    id,
    label,
    subjects,
    deliveries,
  };
}
