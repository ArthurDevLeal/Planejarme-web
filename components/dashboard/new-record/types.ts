import type { Discipline } from "@/schemas/dashboard/discipline-schema";

export type DisciplineOption = Pick<Discipline, "id" | "name">;
