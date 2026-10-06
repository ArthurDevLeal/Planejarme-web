import { requiredString } from "@/components/dashboard/new-record/form-helpers";
import * as v from "valibot";

export const MaterialFormSchema = v.pipe(
  v.object({
    title: v.pipe(requiredString("Informe o título do material"), v.maxLength(200, "Use no máximo 200 caracteres.")),
    disciplineId: requiredString("Selecione a disciplina"),
    link: v.optional(v.union([v.literal(""), v.pipe(v.string(), v.url("Informe um link válido"))])),
    file: v.optional(v.file("Arquivo inválido")),
  }),
  v.forward(
    v.partialCheck(
      [["link"], ["file"]],
      (input) => Boolean(input.link) || Boolean(input.file),
      "Informe um link ou selecione um arquivo",
    ),
    ["link"],
  ),
);

export type MaterialFormValues = v.InferOutput<typeof MaterialFormSchema>;