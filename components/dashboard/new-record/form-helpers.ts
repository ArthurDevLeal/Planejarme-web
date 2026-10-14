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
  v.union([
    v.pipe(v.number(), v.integer()),
    v.pipe(requiredString(message), v.regex(/^\d+$/, "Use apenas números inteiros"), v.transform(Number)),
  ]);

export function addHoursToTime(startTime: string, durationHours: number): string {
  const [hour = 0, minute = 0] = startTime.split(":").map(Number);
  const total = Math.min(23 * 60 + 59, hour * 60 + minute + durationHours * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}