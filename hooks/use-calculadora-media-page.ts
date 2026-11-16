"use client";

import { useState, useMemo, useTransition } from "react";
import { finalExamAverage, neededOnFinalExam, resolveRule } from "@/lib/approval";
import { useUserDashboard } from "@/hooks/use-user-dashboard";
import { disciplinesApi, evaluationsApi } from "@/api/resources";
import { academicDate } from "@/lib/academic-date";
import {
  type AvaliacaoSimulada,
  fromEvaluationToSimulada,
  calculateCurrentAverage,
  calculateNeededOnNext,
  calculateNeededOnFinal,
  formatGrade,
  calculateWeightSum,
  getWeightPlanStatus,
  roundGrade,
  type RoundingMode,
} from "@/lib/calculadora-helpers";

export interface CalculadoraMediaPageProps {
  initialDisciplineId?: string;
}

export function useCalculadoraMediaPage({
  initialDisciplineId,
}: CalculadoraMediaPageProps = {}) {
  const { dashboard, isLoading, error, refetch } = useUserDashboard({ include: ["evaluations"] });

  const disciplines = useMemo(
    () => dashboard?.disciplines ?? [],
    [dashboard?.disciplines],
  );

  const roundingMode: RoundingMode =
    dashboard?.user?.roundingMode ?? "NEAREST";

  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>(initialDisciplineId ?? "");
  const selectedDiscipline = useMemo(
    () => disciplines.find((d) => d.id === selectedDisciplineId) ?? null,
    [disciplines, selectedDisciplineId],
  );
  // Regra da disciplina (ou o padrão do usuário): mesma conta do painel de risco.
  const rule = useMemo(
    () => resolveRule(selectedDiscipline ?? {}, { passingScore: dashboard?.user?.passingScore ?? 7, maxAbsencePct: dashboard?.user?.maxAbsencePct ?? 25 }),
    [selectedDiscipline, dashboard?.user?.passingScore, dashboard?.user?.maxAbsencePct],
  );
  const passingScore = rule.passingScore;
  const finalFormula =
    rule.finalExamWeight >= 1
      ? `A nota da final substitui a média; passa com ${formatGrade(rule.finalPassingScore, roundingMode)}`
      : rule.finalExamWeight === 0.5
        ? `Média final = (Média semestral + Nota da final) / 2; passa com ${formatGrade(rule.finalPassingScore, roundingMode)}`
        : `A final vale ${Math.round(rule.finalExamWeight * 100)}% da média final; passa com ${formatGrade(rule.finalPassingScore, roundingMode)}`;

  const [tipo, setTipo] = useState<"simples" | "ponderado">("simples");
  const [evaluations, setEvaluations] = useState<AvaliacaoSimulada[]>([]);
  const [finalExamInput, setFinalExamInput] = useState<string>("");
  const [finalSimulationResult, setFinalSimulationResult] = useState<{
    calculatedAverage: number;
    passed: boolean;
  } | null>(null);

  const [, startTransition] = useTransition();

  const [syncedDiscipline, setSyncedDiscipline] = useState<typeof selectedDiscipline | undefined>(undefined);
  if (selectedDiscipline !== syncedDiscipline) {
    setSyncedDiscipline(selectedDiscipline);
    setFinalSimulationResult(null);
    if (!selectedDiscipline) {
      setEvaluations([]);
    } else {
      const isWeighted = selectedDiscipline.gradingSystem === "WEIGHTED";
      setTipo(isWeighted ? "ponderado" : "simples");

      setEvaluations((selectedDiscipline.evaluations ?? []).filter((ev) => ev.kind !== "FINAL").map((ev) => fromEvaluationToSimulada(ev)));
    }
  }

  async function handleTipoChange(newTipo: string) {
    const isPonderado = newTipo === "ponderado";
    const newSystem = isPonderado ? "WEIGHTED" : "ARITHMETIC";
    setTipo(isPonderado ? "ponderado" : "simples");

    if (selectedDisciplineId) {
      try {
        await disciplinesApi.update(selectedDisciplineId, {
          gradingSystem: newSystem,
        });
        await refetch();
      } catch (err) {
        console.error("Erro ao atualizar o sistema de notas da disciplina:", err);
      }
    }
  }

  function handleEditarNota(id: string, nota: number) {
    const clampedNota = Math.max(0, Math.min(10, Number.isNaN(nota) ? 0 : nota));
    setEvaluations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, nota: clampedNota, status: "confirmada" } : a)),
    );

    const item = evaluations.find((a) => a.id === id);
    if (item && !item.isSimulated) {
      startTransition(async () => {
        try {
          await evaluationsApi.update(id, { score: clampedNota });
          await refetch();
        } catch (err) {
          console.error("Erro ao persistir nota no banco:", err);
        }
      });
    }
  }

  function handleEditarPeso(id: string, pesoPercent: number) {
    const clampedPercent = Math.min(100, Math.max(0, Number.isNaN(pesoPercent) ? 0 : pesoPercent));
    const newPeso = Number(((clampedPercent / 100) * 10).toFixed(1));

    setEvaluations((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, pesoPercent: clampedPercent, peso: newPeso } : a,
      ),
    );

    const item = evaluations.find((a) => a.id === id);
    if (item && !item.isSimulated) {
      startTransition(async () => {
        try {
          await evaluationsApi.update(id, { weight: Math.max(0.1, newPeso) });
          await refetch();
        } catch (err) {
          console.error("Erro ao persistir peso no banco:", err);
        }
      });
    }
  }

  function handleRemover(id: string) {
    const item = evaluations.find((a) => a.id === id);
    setEvaluations((prev) => prev.filter((a) => a.id !== id));

    if (item && !item.isSimulated) {
      startTransition(async () => {
        try {
          await evaluationsApi.remove(id);
          await refetch();
        } catch (err) {
          console.error("Erro ao excluir avaliação no banco:", err);
        }
      });
    }
  }

  async function handleAdicionarProva() {
    if (!selectedDisciplineId) return;

    const count = evaluations.length + 1;
    const title = `Prova ${count}`;
    const weight = 1.0;
    const today = dashboard?.today ?? academicDate();

    try {
      const created = await evaluationsApi.create({
        title,
        weight,
        score: undefined,
        date: today,
        disciplineId: selectedDisciplineId,
      });

      const newItem: AvaliacaoSimulada = {
        id: created.id,
        nome: created.title,
        peso: created.weight,
        pesoPercent: 10,
        nota: null,
        status: "pendente",
        date: today,
        isSimulated: false,
      };

      setEvaluations((prev) => [...prev, newItem]);
      await refetch();
    } catch {
      const fallbackItem: AvaliacaoSimulada = {
        id: crypto.randomUUID(),
        nome: title,
        peso: weight,
        pesoPercent: 10,
        nota: null,
        status: "simulada",
        date: today,
        isSimulated: true,
      };
      setEvaluations((prev) => [...prev, fallbackItem]);
    }
  }

  const currentGradingSystem = tipo === "ponderado" ? "WEIGHTED" : "ARITHMETIC";
  const currentAverage = useMemo(
    () => calculateCurrentAverage(evaluations, currentGradingSystem),
    [evaluations, currentGradingSystem],
  );

  const neededNext = useMemo(
    () => calculateNeededOnNext(evaluations, currentGradingSystem, passingScore, roundingMode),
    [evaluations, currentGradingSystem, passingScore, roundingMode],
  );

  const finalGradeStatus = useMemo(
    () => {
      if (currentAverage === null || currentAverage >= passingScore || !rule.hasFinalExam) {
        return calculateNeededOnFinal(currentAverage, passingScore, roundingMode);
      }
      if (rule.finalMinAverage !== null && currentAverage < rule.finalMinAverage) {
        return { needed: null, scoreText: "—", description: `Média abaixo de ${formatGrade(rule.finalMinAverage, roundingMode)}: sem direito à prova final.` };
      }
      const needed = neededOnFinalExam(currentAverage, rule);
      return needed > 10
        ? { needed, scoreText: "> 10", description: "Média semestral insuficiente para recuperação na prova final." }
        : { needed, scoreText: `${formatGrade(needed, roundingMode)}/10`, description: `Você precisa de pelo menos ${formatGrade(needed, roundingMode)} na prova final.` };
    },
    [currentAverage, passingScore, roundingMode, rule],
  );

  const totalWeightPercent = useMemo(
    () => calculateWeightSum(evaluations),
    [evaluations],
  );
  const weightPlanStatus = getWeightPlanStatus(totalWeightPercent);

  function handleCalculateFinal() {
    const grade = parseFloat(finalExamInput.replace(",", "."));
    if (Number.isNaN(grade) || grade < 0 || grade > 10) return;

    const avg = currentAverage ?? 0;
    const finalAvg = finalExamAverage(avg, grade, rule);

    setFinalSimulationResult({
      calculatedAverage: roundGrade(finalAvg, roundingMode),
      passed: finalAvg >= rule.finalPassingScore,
    });
  }

  return {
    disciplines,
    selectedDisciplineId,
    setSelectedDisciplineId,
    selectedDiscipline,
    tipo,
    handleTipoChange,
    evaluations,
    handleEditarNota,
    handleEditarPeso,
    handleRemover,
    handleAdicionarProva,
    currentAverage,
    neededNext,
    finalGradeStatus,
    totalWeightPercent,
    weightPlanStatus,
    finalExamInput,
    setFinalExamInput,
    finalSimulationResult,
    handleCalculateFinal,
    passingScore,
    finalFormula,
    roundingMode,
    isLoading,
    error: error ? error.message : null,
  };
}
