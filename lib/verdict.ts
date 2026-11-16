import { VERDICT_SEVERITY, type DisciplineStatusPayload, type Verdict } from "@/lib/approval";

/** ok = verde, todo = âmbar, alert = vermelho, none = sem status (cinza). Mesmo vocabulário do VerdictLine da Visão hoje. */
export type VerdictTone = "ok" | "todo" | "alert" | "none";

export const VERDICT_LABEL: Record<Verdict, string> = {
  NO_DATA: "Sem notas",
  PASSED: "Aprovado",
  SAFE: "Em dia",
  ATTENTION: "Atenção",
  FINAL: "Na final",
  RISK: "Em risco",
  FAILED_GRADE: "Reprovado",
  FAILED_ABSENCE: "Reprovado por falta",
};

export function verdictTone(verdict: Verdict): VerdictTone {
  if (verdict === "PASSED" || verdict === "SAFE") return "ok";
  if (verdict === "ATTENTION" || verdict === "FINAL") return "todo";
  if (verdict === "NO_DATA") return "none";
  return "alert";
}

/** Texto na cor do status (ink sobre branco, AA). */
export const TONE_TEXT: Record<VerdictTone, string> = {
  ok: "text-affirmative",
  todo: "text-[#9A5300]",
  alert: "text-[#C62F35]",
  none: "text-muted-foreground",
};

/** Badge: tint de 12% com o ink do mesmo status. */
export const TONE_BADGE: Record<VerdictTone, string> = {
  ok: "bg-affirmative/12 text-affirmative",
  todo: "bg-[#F08A00]/14 text-[#9A5300]",
  alert: "bg-destructive/12 text-[#C62F35]",
  none: "bg-foreground/[0.06] text-muted-foreground",
};

export const severity = (status?: DisciplineStatusPayload) => (status ? VERDICT_SEVERITY[status.verdict] : -1);

/** "Pode faltar mais": número e unidade para a well. */
export function absencesLeftLabel(status: DisciplineStatusPayload): { value: string; unit: string } {
  if (status.absencesLimit <= 0) return { value: "—", unit: "sem limite cadastrado" };
  if (status.absencesLeft < 0) return { value: String(status.absencesUsed), unit: `de ${status.absencesLimit}, passou do limite` };
  return { value: String(status.absencesLeft), unit: status.absencesLeft === 1 ? "aula" : "aulas" };
}

export function gradeBR(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}
