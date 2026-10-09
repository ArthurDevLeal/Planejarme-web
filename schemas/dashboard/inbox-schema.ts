import * as v from "valibot";

export const InboxClassifyFormSchema = v.object({
  discipline: v.pipe(
    v.string("Selecione uma matéria."),
    v.nonEmpty("Selecione uma matéria."),
  ),
  module: v.picklist(
    ["material", "shortcut", "task"],
    "Escolha para qual módulo mover.",
  ),
});

export type InboxClassifyFormValues = v.InferOutput<
  typeof InboxClassifyFormSchema
>;
