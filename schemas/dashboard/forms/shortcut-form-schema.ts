import * as v from "valibot";

export const ShortcutFormSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1, "Digite o nome do atalho.")),
  link: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Digite o link do atalho."),
    v.check((val) => {
      try {
        const candidate = /^https?:\/\//i.test(val) ? val : `https://${val}`;
        const parsed = new URL(candidate);
        return (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          Boolean(parsed.hostname)
        );
      } catch {
        return false;
      }
    }, "Digite um link válido."),
  ),
  disciplineId: v.optional(v.nullable(v.string())),
});

export type ShortcutFormValues = v.InferOutput<typeof ShortcutFormSchema>;

