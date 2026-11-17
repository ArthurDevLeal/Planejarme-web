import * as v from "valibot";
import { serializedDateSchema } from "./shared-schema";

export const DECK_SIZES = [10, 20, 30] as const;
export type DeckSize = (typeof DECK_SIZES)[number];
export const REVIEW_GRADES = ["again", "hard", "good", "easy"] as const;
export type ReviewGrade = (typeof REVIEW_GRADES)[number];

const finite = v.pipe(v.number(), v.finite());
const id = v.pipe(v.string(), v.minLength(1));

export const createDeckSchema = v.object({
  disciplineId: id,
  materialIds: v.optional(v.pipe(v.array(id), v.minLength(1), v.maxLength(30))),
  count: v.picklist(DECK_SIZES),
});
export type CreateDeckInput = v.InferInput<typeof createDeckSchema>;

export const reviewInputSchema = v.object({ grade: v.picklist(REVIEW_GRADES) });

export const deckSummarySchema = v.object({ id: v.string(), title: v.string(), disciplineId: v.string(), cardCount: finite });

export const deckListSchema = v.object({
  decks: v.array(v.object({
    id: v.string(),
    title: v.string(),
    disciplineId: v.string(),
    disciplineName: v.string(),
    cardCount: finite,
    dueCount: finite,
    createdAt: serializedDateSchema,
  })),
  usage: v.object({ used: finite, limit: finite, renewsAt: serializedDateSchema }),
});
export type DeckList = v.InferOutput<typeof deckListSchema>;

export const deckSchema = v.object({
  id: v.string(),
  title: v.string(),
  disciplineId: v.string(),
  disciplineName: v.string(),
  createdAt: serializedDateSchema,
  cards: v.array(v.object({ id: v.string(), front: v.string(), back: v.string(), dueAt: serializedDateSchema, reps: finite })),
});
export type Deck = v.InferOutput<typeof deckSchema>;

export const studyCardSchema = v.object({
  id: v.string(),
  front: v.string(),
  back: v.string(),
  reps: finite,
  // Próximo intervalo de cada nota ("10 min", "4 dias"); ausente em APIs antigas.
  preview: v.optional(v.object({ again: v.string(), hard: v.string(), good: v.string(), easy: v.string() })),
});
export type StudyCard = v.InferOutput<typeof studyCardSchema>;
export const studySchema = v.object({ cards: v.array(studyCardSchema), total: finite });

export const reviewResultSchema = v.object({ id: v.string(), dueAt: serializedDateSchema, intervalDays: finite, ease: finite, reps: finite });
export type ReviewResult = v.InferOutput<typeof reviewResultSchema>;
