import type { StatusAvaliacao } from "@/components/dashboard/calculadora-media/table-data";
import type { Evaluation } from "@/schemas/dashboard/evaluation-schema";

export interface AvaliacaoSimulada {
  id: string;
  nome: string;
  peso: number;
  pesoPercent: number;
  nota: number | null;
  status: StatusAvaliacao;
  date?: string;
  isSimulated?: boolean;
}

export function fromEvaluationToSimulada(
  evaluation: Evaluation,
  totalDisciplineWeight = 10,
): AvaliacaoSimulada {
  const peso = evaluation.weight;
  const pesoPercent =
    totalDisciplineWeight > 0 ? (peso / totalDisciplineWeight) * 100 : peso * 10;

  return {
    id: evaluation.id,
    nome: evaluation.title,
    peso,
    pesoPercent: Number(pesoPercent.toFixed(1)),
    nota: evaluation.score,
    status: evaluation.score !== null ? "confirmada" : "pendente",
    date: evaluation.date.slice(0, 10),
    isSimulated: false,
  };
}

export function calculateWeightSum(evaluations: AvaliacaoSimulada[]): number {
  return evaluations.reduce((sum, item) => sum + (item.pesoPercent || 0), 0);
}

export type WeightPlanStatus = "complete" | "incomplete" | "exceeded";

/** RN06: na média ponderada os pesos precisam fechar 100% (peso 10). Tolera o arredondamento de 0,1%. */
export function getWeightPlanStatus(totalPercent: number): WeightPlanStatus {
  if (Math.abs(totalPercent - 100) < 0.05) return "complete";
  return totalPercent < 100 ? "incomplete" : "exceeded";
}

export function calculateCurrentAverage(
  evaluations: AvaliacaoSimulada[],
  gradingSystem: "ARITHMETIC" | "WEIGHTED" = "ARITHMETIC",
): number | null {
  const graded = evaluations.filter((item) => item.nota !== null && !Number.isNaN(item.nota));
  if (graded.length === 0) return null;

  if (gradingSystem === "ARITHMETIC") {
    const sum = graded.reduce((acc, item) => acc + (item.nota ?? 0), 0);
    return sum / graded.length;
  }

  const totalWeight = graded.reduce((acc, item) => acc + Math.max(0, item.peso), 0);
  if (totalWeight <= 0) return null;

  const weightedSum = graded.reduce(
    (acc, item) => acc + (item.nota ?? 0) * Math.max(0, item.peso),
    0,
  );
  return weightedSum / totalWeight;
}

export type RoundingMode = "NEAREST" | "UP" | "DOWN";

/** RN09: notas calculadas com 2 casas, arredondando conforme a preferência do usuário. */
export function roundGrade(value: number, mode: RoundingMode = "NEAREST"): number {
  const round = mode === "UP" ? Math.ceil : mode === "DOWN" ? Math.floor : Math.round;
  // toFixed(6) evita erro de ponto flutuante (ex.: 6.33 * 100 = 632.9999…).
  return round(Number((value * 100).toFixed(6))) / 100;
}

export function formatGrade(value: number, mode: RoundingMode = "NEAREST"): string {
  return roundGrade(value, mode).toFixed(2);
}

export interface NeededOnNextResult {
  needed: number | null;
  description: string;
  highlight?: string;
}

export function calculateNeededOnNext(
  evaluations: AvaliacaoSimulada[],
  gradingSystem: "ARITHMETIC" | "WEIGHTED" = "ARITHMETIC",
  passingScore = 7.0,
  roundingMode: RoundingMode = "NEAREST",
): NeededOnNextResult {
  const pending = evaluations.filter((item) => item.nota === null);
  const graded = evaluations.filter((item) => item.nota !== null && !Number.isNaN(item.nota));

  if (evaluations.length === 0) {
    return {
      needed: null,
      description: "Cadastre avaliações para calcular.",
    };
  }

  if (pending.length === 0) {
    const avg = calculateCurrentAverage(evaluations, gradingSystem);
    if (avg !== null && avg >= passingScore) {
      return {
        needed: 0,
        description: "Parabéns!",
        highlight: "Meta atingida",
      };
    }
    return {
      needed: null,
      description: "Todas as provas realizadas.",
      highlight: "Abaixo da meta",
    };
  }

  const nextPending = pending[0];

  if (gradingSystem === "ARITHMETIC") {
    const totalCount = evaluations.length;
    const gradedSum = graded.reduce((acc, item) => acc + (item.nota ?? 0), 0);
    const targetSum = passingScore * totalCount;
    const remainingNeeded = targetSum - gradedSum;

    if (pending.length === 1) {
      const needed = Math.max(0, remainingNeeded);
      if (needed <= 0) {
        return {
          needed: 0,
          description: "Aprovação garantida",
          highlight: "Você já passou",
        };
      }
      if (needed > 10) {
        return {
          needed,
          description: "Atenção",
          highlight: "Matematicamente na final",
        };
      }
      return {
        needed,
        description: "Você precisa de",
        highlight: `${formatGrade(needed, roundingMode)} na ${nextPending.nome} para passar`,
      };
    }

    // Múltiplas pendentes: média necessária nas restantes
    const neededPerPending = Math.max(0, remainingNeeded / pending.length);
    if (neededPerPending <= 0) {
      return {
        needed: 0,
        description: "Aprovação garantida",
        highlight: "Você já passou",
      };
    }
    if (neededPerPending > 10) {
      return {
        needed: neededPerPending,
        description: "Atenção",
        highlight: "Matematicamente na final",
      };
    }
    return {
      needed: neededPerPending,
      description: "Você precisa de média",
      highlight: `${formatGrade(neededPerPending, roundingMode)} nas próximas provas`,
    };
  }

  // Sistema Ponderado
  const totalWeight = evaluations.reduce((acc, item) => acc + Math.max(0, item.peso), 0);
  if (totalWeight <= 0) {
    return { needed: null, description: "Defina os pesos das avaliações." };
  }

  const gradedWeightedSum = graded.reduce(
    (acc, item) => acc + (item.nota ?? 0) * Math.max(0, item.peso),
    0,
  );
  const targetWeightedSum = passingScore * totalWeight;
  const remainingWeightedNeeded = targetWeightedSum - gradedWeightedSum;
  const pendingWeight = pending.reduce((acc, item) => acc + Math.max(0, item.peso), 0);

  if (pendingWeight <= 0) {
    return { needed: null, description: "Defina os pesos das avaliações pendentes." };
  }

  const neededWeightedScore = remainingWeightedNeeded / pendingWeight;
  if (neededWeightedScore <= 0) {
    return {
      needed: 0,
      description: "Aprovação garantida",
      highlight: "Você já passou",
    };
  }
  if (neededWeightedScore > 10) {
    return {
      needed: neededWeightedScore,
      description: "Atenção",
      highlight: "Matematicamente na final",
    };
  }

  return {
    needed: neededWeightedScore,
    description: "Você precisa de",
    highlight: `${formatGrade(neededWeightedScore, roundingMode)} na ${nextPending.nome} para passar`,
  };
}

export interface FinalGradeStatus {
  needed: number | null;
  scoreText: string;
  description: string;
}

export function calculateNeededOnFinal(
  currentAverage: number | null,
  passingScore = 7.0,
  roundingMode: RoundingMode = "NEAREST",
): FinalGradeStatus {
  if (currentAverage === null) {
    return {
      needed: null,
      scoreText: "—",
      description: "Informe suas notas para calcular a final.",
    };
  }

  if (currentAverage >= passingScore) {
    return {
      needed: 0,
      scoreText: "0/10",
      description: "Você não precisa se preocupar com a final.",
    };
  }

  // Nota final necessária: (Média Semestral + Nota Final) / 2 = passingScore => Nota Final = 2 * passingScore - Média Semestral
  const needed = 2 * passingScore - currentAverage;

  if (needed > 10) {
    return {
      needed,
      scoreText: "> 10",
      description: "Média semestral insuficiente para recuperação na prova final.",
    };
  }

  return {
    needed,
    scoreText: `${formatGrade(needed, roundingMode)}/10`,
    description: `Você precisa de pelo menos ${formatGrade(needed, roundingMode)} na prova final.`,
  };
}

export function calculateFinalAverage(
  currentAverage: number,
  finalExamGrade: number,
): number {
  return (currentAverage + finalExamGrade) / 2;
}
