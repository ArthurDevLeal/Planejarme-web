import * as v from "valibot";
export const serializedDateSchema = v.pipe(v.string(), v.isoTimestamp());
export const dateStringSchema = v.pipe(
  v.string(),
  v.nonEmpty("Informe uma data."),
  v.check(
    (value) => Number.isFinite(Date.parse(value)),
    "Informe uma data válida.",
  ),
);
