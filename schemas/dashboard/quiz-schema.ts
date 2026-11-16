import * as v from "valibot";
import { serializedDateSchema } from "./shared-schema";

export const QUIZ_SIZES = [10, 15, 20] as const;
export type QuizSize = (typeof QUIZ_SIZES)[number];
export const QUIZ_LEVELS = ["BASIC", "MEDIUM", "ADVANCED"] as const;
export type QuizLevel = (typeof QUIZ_LEVELS)[number];

const status = v.picklist(["READY", "DONE", "FAILED"]);
const finite = v.pipe(v.number(), v.finite());

export const createQuizSchema = v.object({
  disciplineId: v.pipe(v.string(), v.minLength(1)),
  evaluationId: v.optional(v.pipe(v.string(), v.minLength(1))),
  materialIds: v.optional(v.pipe(v.array(v.pipe(v.string(), v.minLength(1))), v.minLength(1), v.maxLength(30))),
  count: v.picklist(QUIZ_SIZES),
  level: v.optional(v.picklist(QUIZ_LEVELS)),
});
export type CreateQuizInput = v.InferInput<typeof createQuizSchema>;

export const submitQuizSchema = v.object({
  answers: v.pipe(
    v.array(v.object({ questionId: v.pipe(v.string(), v.minLength(1)), chosenIndex: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(3)) })),
    v.maxLength(50),
  ),
});
export type QuizAnswerInput = v.InferInput<typeof submitQuizSchema>["answers"][number];

// answerIndex e explanation só chegam depois de entregue (status DONE).
export const quizQuestionSchema = v.object({
  id: v.string(),
  prompt: v.string(),
  options: v.array(v.string()),
  sourceMaterialId: v.optional(v.nullable(v.string()), null),
  answerIndex: v.optional(v.number()),
  explanation: v.optional(v.string()),
});
export type QuizQuestion = v.InferOutput<typeof quizQuestionSchema>;

export const quizSchema = v.object({
  id: v.string(),
  disciplineId: v.string(),
  evaluationId: v.nullable(v.string()),
  status,
  score: v.nullable(finite),
  createdAt: serializedDateSchema,
  materials: v.array(v.object({ id: v.string(), title: v.string() })),
  questions: v.array(quizQuestionSchema),
  answers: v.nullable(v.array(v.object({ questionId: v.string(), chosenIndex: v.nullable(v.number()) }))),
});
export type Quiz = v.InferOutput<typeof quizSchema>;

export const quizListSchema = v.object({
  quizzes: v.array(v.object({
    id: v.string(),
    disciplineId: v.string(),
    evaluationId: v.nullable(v.string()),
    status,
    score: v.nullable(finite),
    questionCount: finite,
    createdAt: serializedDateSchema,
  })),
  usage: v.object({ used: finite, limit: finite, renewsAt: serializedDateSchema }),
});
export type QuizList = v.InferOutput<typeof quizListSchema>;
