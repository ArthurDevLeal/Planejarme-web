import * as v from "valibot";

/** Retrospectiva do semestre (GET /semesters/:id/wrapped). null = não há o dado, o cartão some. */
export const wrappedSchema = v.object({
  semesterName: v.string(),
  attendancePct: v.nullable(v.number()),
  disciplineCount: v.number(),
  passedCount: v.number(),
  bestGrade: v.nullable(v.object({ disciplineName: v.string(), evaluationTitle: v.string(), score: v.number() })),
  biggestTurnaround: v.nullable(v.object({ disciplineName: v.string(), lowestScore: v.number(), passingScore: v.number() })),
  mostMissedWeekday: v.nullable(v.object({ dayOfWeek: v.number(), count: v.number() })),
  tasksCompleted: v.number(),
  quizzesDone: v.number(),
  quizAverage: v.nullable(v.number()),
  classmatesImported: v.number(),
  daysToEnd: v.number(),
  available: v.boolean(),
});
export type Wrapped = v.InferOutput<typeof wrappedSchema>;
