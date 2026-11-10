import {
  IconAtom,
  IconBook2,
  IconChartBar,
  IconCode,
  IconFlask,
  IconGavel,
  IconHeartbeat,
  IconLanguage,
  IconMathFunction,
  IconPalette,
  type Icon,
} from "@tabler/icons-react";
import { toneAt } from "@/components/dashboard/tarefas/calendario/utils";

/** Ícones que o aluno pode dar à disciplina. A chave é o que vai para a API (`Discipline.icon`). */
export const DISCIPLINE_ICONS: { key: string; label: string; Icon: Icon }[] = [
  { key: "book", label: "Livro", Icon: IconBook2 },
  { key: "math-function", label: "Matemática", Icon: IconMathFunction },
  { key: "atom", label: "Física", Icon: IconAtom },
  { key: "flask", label: "Laboratório", Icon: IconFlask },
  { key: "code", label: "Programação", Icon: IconCode },
  { key: "chart-bar", label: "Estatística", Icon: IconChartBar },
  { key: "language", label: "Línguas", Icon: IconLanguage },
  { key: "palette", label: "Artes", Icon: IconPalette },
  { key: "gavel", label: "Direito", Icon: IconGavel },
  { key: "heartbeat", label: "Saúde", Icon: IconHeartbeat },
];

export const DISCIPLINE_TONE_NAMES = ["Azul", "Rosa", "Violeta", "Amarelo", "Verde", "Laranja"];

export const disciplineIcon = (key: string | null | undefined): Icon =>
  DISCIPLINE_ICONS.find((item) => item.key === key)?.Icon ?? IconBook2;

/** Cor escolhida pelo aluno; sem escolha, vale a posição da disciplina na lista (comportamento anterior). */
export const disciplineToneIndex = (discipline: { color?: number | null } | undefined, position: number) =>
  discipline?.color ?? position;

export const disciplineTone = (discipline: { color?: number | null } | undefined, position: number) =>
  toneAt(disciplineToneIndex(discipline, position));
