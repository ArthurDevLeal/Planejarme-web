import * as v from "valibot";

export const classTemplateSchema = v.object({ token: v.string(), importCount: v.number() });
export type ClassTemplate = v.InferOutput<typeof classTemplateSchema>;

const nullableNumber = v.nullable(v.number());

/** Prévia pública do link da turma: só o que a turma compartilha, nunca notas, faltas ou arquivos. */
export const classPreviewSchema = v.object({
  disciplineName: v.string(),
  ownerFirstName: v.string(),
  professor: v.nullable(v.string()),
  classroom: v.nullable(v.string()),
  workloadHours: v.number(),
  color: nullableNumber,
  icon: v.nullable(v.string()),
  schedules: v.array(v.object({ dayOfWeek: v.number(), startTime: v.nullable(v.string()), endTime: v.nullable(v.string()) })),
  evaluations: v.array(v.object({ title: v.string(), weight: v.number(), date: v.string(), kind: v.string() })),
  ruleText: v.string(),
  importCount: v.number(),
  ownerReferralCode: v.nullable(v.string()),
});
export type ClassPreview = v.InferOutput<typeof classPreviewSchema>;

export const classImportSchema = v.object({ disciplineId: v.string(), alreadyImported: v.boolean() });
