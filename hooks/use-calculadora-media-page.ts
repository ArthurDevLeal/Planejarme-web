"use client";

import { useState, useMemo, useTransition } from "react";
import { useUserDashboard } from "@/hooks/use-user";
import { disciplinesApi, evaluationsApi } from "@/api/resources";
import { academicDate } from "@/lib/academic-date";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import {
  type AvaliacaoSimulada,
  fromEvaluationToSimulada,
  calculateCurrentAverage,
  calculateNeededOnNext,
  calculateNeededOnFinal,
  calculateWeightSum,
  getWeightPlanStatus,
  roundGrade,
  type RoundingMode,
  calculateFinalAverage,
} from "@/lib/calculadora-helpers";

export interface CalculadoraMediaPageInitialData {
  initialData?: Dashboard;
  initialError?: string;
  initialDate?: string;
  /** Matéria já selecionada ao chegar por link (ex.: Visão Hoje), para ver a nota necessária num clique. */
  initialDisciplineId?: string;
}

export function useCalculadoraMediaPage({
  initialData,
  initialError,
  initialDate,
  initialDisciplineId,
}: CalculadoraMediaPageInitialData = {}) {
  const userId = initialData?.user?.id ?? "me";
  const { dashboard, isLoading, error, refetch } = useUserDashboard(userId, initialData);

  const disciplines = useMemo(
    () => dashboard?.disciplines ?? initialData?.disciplines ?? [],
    [dashboard?.disciplines, initialData?.disciplines],
  );

  const passingScore = dashboard?.user?.passingScore ?? initialData?.user?.passingScore ?? 7.0;
  const roundingMode: RoundingMode =
    dashboard?.user?.roundingMode ?? initialData?.user?.roundingMode ?? "NEAREST";

  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>(initialDisciplineId ?? "");
  const selectedDiscipline = useMemo(
    () => disciplines.find((d) => d.id === selectedDisciplineId) ?? null,
    [disciplines, selectedDisciplineId],
  );

  const [tipo, setTipo] = useState<"simples" | "ponderado">("simples");
  const [evaluations, setEvaluations] = useState<AvaliacaoSimulada[]>([]);
  const [finalExamInput, setFinalExamInput] = useState<string>("");
  const [finalSimulationResult, setFinalSimulationResult] = useState<{
    calculatedAverage: number;
    passed: boolean;
  } | null>(null);

  const [, startTransition] = useTransition();

  // Quando o usuário seleciona ou altera a disciplina (sincronizado durante o render, sem efeito)
  const [syncedDiscipline, setSyncedDiscipline] = useState<typeof selectedDiscipline | undefined>(undefined);
  if (selectedDiscipline !== syncedDiscipline) {
    setSyncedDiscipline(selectedDiscipline);
    setFinalSimulationResult(null);
    if (!selectedDiscipline) {
      setEvaluations([]);
    } else {
      const isWeighted = selectedDiscipline.gradingSystem === "WEIGHTED";
      setTipo(isWeighted ? "ponderado" : "simples");

      // Percentual absoluto (peso 10 = 100%), o mesmo usado ao editar, para o aviso da RN06 refletir o plano real.
      setEvaluations((selectedDiscipline.evaluations ?? []).map((ev) => fromEvaluationToSimulada(ev)));
    }
  }

  // Alternar entre simples e ponderado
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

  // Editar nota de uma avaliação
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

  // Editar peso de uma avaliação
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

  // Remover avaliação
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

  // Adicionar prova na simulação (e persiste no banco se houver disciplina selecionada)
  async function handleAdicionarProva() {
    if (!selectedDisciplineId) return;

    const count = evaluations.length + 1;
    const title = `Prova ${count}`;
    const weight = 1.0;
    const today = initialDate ?? dashboard?.today ?? academicDate();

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
      // Fallback local caso falhe a conexão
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

  // Métricas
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
    () => calculateNeededOnFinal(currentAverage, passingScore, roundingMode),
    [currentAverage, passingScore, roundingMode],
  );

  const totalWeightPercent = useMemo(
    () => calculateWeightSum(evaluations),
    [evaluations],
  );
  const weightPlanStatus = getWeightPlanStatus(totalWeightPercent);

  // Calcular Nota Final Simulada
  function handleCalculateFinal() {
    const grade = parseFloat(finalExamInput.replace(",", "."));
    if (Number.isNaN(grade) || grade < 0 || grade > 10) return;

    const avg = currentAverage ?? 0;
    const finalAvg = calculateFinalAverage(avg, grade);

    setFinalSimulationResult({
      calculatedAverage: roundGrade(finalAvg, roundingMode),
      passed: finalAvg >= passingScore,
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
    roundingMode,
    isLoading,
    error: error ? error.message : initialError ?? null,
  };
}
