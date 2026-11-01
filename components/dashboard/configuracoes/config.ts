/**
 * Contorno dos campos da tela de configurações.
 *
 * O padrão das outras telas (`border-none bg-primary-foreground/70`) usa a mesma
 * cor do card, o que deixa o campo invisível quando o fundo da tela não é o
 * primário. Aqui a borda marca o limite do controle.
 */
export const settingsPillClass =
  "h-12 rounded-full border border-border bg-primary-foreground/70 px-5 text-sm";
