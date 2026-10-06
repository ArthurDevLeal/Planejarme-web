import * as v from "valibot";

export const ShortcutFormSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, "Digite o nome do atalho.")),
  link: v.pipe(v.string(), v.url("Digite um link válido.")),
});

export type ShortcutFormValues = v.InferOutput<typeof ShortcutFormSchema>;
