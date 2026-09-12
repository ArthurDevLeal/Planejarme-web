const longDate = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
});

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Terça-feira, 11 de setembro" */
export function formatLongDate(date: Date) {
  return capitalize(longDate.format(date));
}

/** "16 de setembro" */
export function formatShortDate(date: Date) {
  return shortDate.format(date);
}

export function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
