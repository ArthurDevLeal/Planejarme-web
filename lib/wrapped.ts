import { skyAlongDay, type Sky } from "@/lib/skies";
import type { Wrapped } from "@/schemas/dashboard/wrapped-schema";

export const WRAPPED_CARD_IDS = ["abertura", "frequencia", "melhor-nota", "virada", "dia", "tarefas", "colegas", "fechamento"] as const;
export type WrappedCardId = (typeof WRAPPED_CARD_IDS)[number];

/** Um cartão: um número (ou o nome do semestre) e uma frase. `value` null = só a frase. */
export interface WrappedCard {
  id: WrappedCardId;
  value: string | null;
  text: string;
  sky: Sky;
}

const grade = (score: number) => score.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

const WEEKDAYS = ["aos domingos", "às segundas-feiras", "às terças-feiras", "às quartas-feiras", "às quintas-feiras", "às sextas-feiras", "aos sábados"];
const WEEKDAY_LINES: Record<number, string> = {
  0: "Aula no fim de semana pesa mesmo.",
  1: "A segunda-feira sempre cobra o seu preço.",
  5: "A sexta-feira sempre tenta.",
  6: "Aula no fim de semana pesa mesmo.",
};

/** Os cartões que têm dado, em ordem. O céu vai da manhã (primeiro) à noite (último). */
export function wrappedCards(data: Wrapped): WrappedCard[] {
  const cards: Omit<WrappedCard, "sky">[] = [];
  const disciplines = data.disciplineCount;
  cards.push({
    id: "abertura",
    value: data.semesterName,
    text: disciplines ? `${disciplines} ${plural(disciplines, "disciplina", "disciplinas")} e um semestre inteiro. Vamos ver como foi.` : "Vamos ver como foi.",
  });
  if (data.attendancePct !== null) {
    cards.push({ id: "frequencia", value: `${data.attendancePct}%`, text: "foi a sua presença nas aulas do semestre." });
  }
  if (data.bestGrade) {
    const { score, evaluationTitle, disciplineName } = data.bestGrade;
    cards.push({ id: "melhor-nota", value: grade(score), text: `em ${evaluationTitle}, de ${disciplineName}. A sua melhor nota no semestre.` });
  }
  if (data.biggestTurnaround) {
    const { lowestScore, passingScore, disciplineName } = data.biggestTurnaround;
    cards.push({
      id: "virada",
      value: grade(lowestScore),
      text: `foi a sua nota mais baixa em ${disciplineName}, abaixo da média ${grade(passingScore)}. E mesmo assim você está no azul.`,
    });
  }
  if (data.mostMissedWeekday) {
    const { dayOfWeek, count } = data.mostMissedWeekday;
    cards.push({
      id: "dia",
      value: String(count),
      text: `${plural(count, "falta", "faltas")} ${WEEKDAYS[dayOfWeek] ?? ""}, o dia que mais pesou. ${WEEKDAY_LINES[dayOfWeek] ?? "Todo semestre tem o seu dia mais difícil."}`,
    });
  }
  const { tasksCompleted: tasks, quizzesDone: quizzes, quizAverage } = data;
  const average = quizAverage !== null ? `, com média ${grade(quizAverage)}` : "";
  if (tasks > 0) {
    const quizLine = quizzes > 0 ? ` E ${quizzes} ${plural(quizzes, "simulado", "simulados")}${average}.` : "";
    cards.push({ id: "tarefas", value: String(tasks), text: `${plural(tasks, "tarefa concluída", "tarefas concluídas")} no semestre.${quizLine}` });
  } else if (quizzes > 0) {
    cards.push({ id: "tarefas", value: String(quizzes), text: `${plural(quizzes, "simulado feito", "simulados feitos")}${average}.` });
  }
  if (data.classmatesImported > 0) {
    const count = data.classmatesImported;
    cards.push({ id: "colegas", value: String(count), text: `${plural(count, "vez", "vezes")} um colega importou uma disciplina sua. Você montou, a turma aproveitou.` });
  }
  const passed = data.passedCount;
  cards.push(passed > 0
    ? { id: "fechamento", value: `${passed} de ${disciplines}`, text: `${plural(disciplines, "disciplina aprovada", "disciplinas aprovadas")}. Até o próximo semestre.` }
    : { id: "fechamento", value: null, text: "Até o próximo semestre." });

  return cards.map((card, index) => ({ ...card, sky: skyAlongDay(index / (cards.length - 1)) }));
}
