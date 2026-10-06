import type { Discipline } from "@/schemas/discipline-schema";

export type DisciplineOption = Pick<Discipline, "id" | "name">;
