import * as v from "valibot";

export const requiredString = (message: string) => v.pipe(v.string(message), v.trim(), v.nonEmpty(message));

const DECIMAL = /^\d+([.,]\d+)?$/;
const toNumber = (value: string) => Number(value.replace(",", "."));

export const decimalString = (message: string) =>
  v.pipe(requiredString(message), v.regex(DECIMAL, "Informe um número válido"), v.transform(toNumber));

export const optionalDecimalString = () =>
  v.optional(
    v.pipe(
      v.string(),
      v.trim(),
      v.check((value) => value === "" || DECIMAL.test(value), "Informe um número válido"),
      v.transform((value) => (value === "" ? undefined : toNumber(value))),
    ),
  );

export const integerString = (message: string) =>
  v.pipe(requiredString(message), v.regex(/^\d+$/, "Use apenas números inteiros"), v.transform(Number));