import { userSchema } from "./user-schema";
import * as v from "valibot";
import type { Discipline } from "./discipline-schema";
import { semesterItemSchema } from "./semester-schema";
import type { Task } from "./task-schema";

export const userContextSchema = v.object({
  today: v.optional(v.string()),
  currentSemesterId: v.optional(v.nullable(v.string())),
  currentSemesterName: v.optional(v.nullable(v.string())),
  disciplineCount: v.optional(v.pipe(v.number(), v.finite())),
  semesters: v.optional(v.array(semesterItemSchema)),
  user: v.pick(userSchema, [
    "id",
    "name",
    "email",
    "phone",
    "course",
    "institution",
    "passingScore",
    "maxAbsencePct",
    "roundingMode",
    "defaultGradingSystem",
  ]),
});
export type UserContext = v.InferOutput<typeof userContextSchema>;

/** O que uma tela do painel recebe, montado a partir das buscas que ela pediu. */
export type Dashboard = UserContext & { disciplines: Discipline[]; tasks: Task[] };
