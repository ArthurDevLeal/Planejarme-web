/**
 * Regras de Negócio — Centralizador de Disciplinas, Horários e Faltas
 *
 * RN01 — Limite Máximo de Faltas:
 * Calculado com base na percentagem mínima exigida (padrão 25% de faltas sobre a carga horária total),
 * salvo se configurado customizadamente no perfil do usuário.
 *
 * RN02 — Níveis de Alerta (Status de Risco):
 * 🟢 Verde (Normal): Faltas acumuladas abaixo de 60% do limite.
 * 🟡 Amarelo (Atenção): Faltas acumuladas entre 60% e 89% do limite.
 * 🔴 Vermelho (Crítico): Faltas acumuladas em 90% ou mais do limite (ou aluno reprovado por falta).
 *
 * RN03 — Incremento e Decremento de Faltas:
 * O acionamento de "Faltei" registra 1 falta na disciplina referente à data/hora atual.
 * O sistema deve permitir a reversão (desfazer falta) até o final do período letivo corrente.
 *
 * RN04 — Trava de Carga Horária Excedida:
 * O número acumulado de faltas registradas em uma disciplina não pode ultrapassar a sua Carga Horária Total.
 */

export type AbsenceRiskLevel = "normal" | "attention" | "critical";

export interface AbsenceRiskInfo {
  status: AbsenceRiskLevel;
  percentage: number;
  label: string;
  textClass: string;
  indicatorClass: string;
  trackClass: string;
  badgeClass: string;
}

export function calculateAbsenceLimit(workloadHours: number, maxAbsencePct = 25): number {
  if (!Number.isFinite(workloadHours) || workloadHours <= 0) return 0;
  const pct = Number.isFinite(maxAbsencePct) && maxAbsencePct >= 0 ? maxAbsencePct : 25;
  return Math.floor(workloadHours * (pct / 100));
}

export function calculateAbsenceRisk(absences: number, limit: number): AbsenceRiskInfo {
  const safeAbsences = Math.max(0, Number.isFinite(absences) ? absences : 0);
  const safeLimit = Math.max(0, Number.isFinite(limit) ? limit : 0);

  if (safeLimit === 0) {
    if (safeAbsences > 0) {
      return {
        status: "critical",
        percentage: 100,
        label: "Reprovado por falta",
        textClass: "text-destructive",
        indicatorClass: "bg-destructive",
        trackClass: "bg-destructive/30",
        badgeClass: "bg-destructive/20 text-destructive border-destructive/30",
      };
    }
    return {
      status: "normal",
      percentage: 0,
      label: "Frequência em dia",
      textClass: "text-affirmative",
      indicatorClass: "bg-affirmative",
      trackClass: "bg-affirmative/30",
      badgeClass: "bg-affirmative/20 text-affirmative border-affirmative/30",
    };
  }

  const percentage = (safeAbsences / safeLimit) * 100;

  if (safeAbsences > safeLimit) {
    return {
      status: "critical",
      percentage,
      label: "Reprovado por falta",
      textClass: "text-destructive",
      indicatorClass: "bg-destructive",
      trackClass: "bg-destructive/30",
      badgeClass: "bg-destructive/20 text-destructive border-destructive/30",
    };
  }

  if (percentage >= 90) {
    return {
      status: "critical",
      percentage,
      label: "Crítico",
      textClass: "text-destructive",
      indicatorClass: "bg-destructive",
      trackClass: "bg-destructive/30",
      badgeClass: "bg-destructive/20 text-destructive border-destructive/30",
    };
  }

  if (percentage >= 60) {
    return {
      status: "attention",
      percentage,
      label: "Atenção",
      textClass: "text-orange-400",
      indicatorClass: "bg-orange-400",
      trackClass: "bg-orange-400/30",
      badgeClass: "bg-orange-400/20 text-orange-400 border-orange-400/30",
    };
  }

  return {
    status: "normal",
    percentage,
    label: "Normal",
    textClass: "text-affirmative",
    indicatorClass: "bg-affirmative",
    trackClass: "bg-affirmative/30",
    badgeClass: "bg-affirmative/20 text-affirmative border-affirmative/30",
  };
}

export function calculateFaltasSummary(
  disciplines: Array<{ absences: number; workloadHours: number }>,
  maxAbsencePct = 25,
): { normal: number; attention: number; critical: number } {
  let normal = 0;
  let attention = 0;
  let critical = 0;

  for (const discipline of disciplines) {
    const limit = calculateAbsenceLimit(discipline.workloadHours, maxAbsencePct);
    const risk = calculateAbsenceRisk(discipline.absences, limit);
    if (risk.status === "normal") normal++;
    else if (risk.status === "attention") attention++;
    else critical++;
  }

  return { normal, attention, critical };
}

export function validateAbsenceWorkloadCeiling(absences: number, workloadHours: number): boolean {
  if (absences < 0) return false;
  return absences <= workloadHours;
}
