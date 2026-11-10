"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { Bar, BarChart, CartesianGrid, Cell, Label, Line, LineChart, Pie, PieChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AsyncCardProps } from "../card-state";
import type { StatisticsPeriod } from "./data";
import { averageBars, deliverySlices, evolution, number, percent } from "./calculations";
import { Heading, StatisticsCard } from "./cards";

interface DataProps extends AsyncCardProps {
  data: StatisticsPeriod;
}

const SERIES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const shortDate = (date: string) => date.slice(5).split("-").reverse().join("/");
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/** Os mesmos números do gráfico em tabela, para leitor de tela e para quem prefere ler. */
function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <details className="text-sm">
      <summary className="min-h-11 w-fit cursor-pointer rounded-full px-1 py-3 text-[13px] font-semibold text-primary">Ver os dados em tabela</summary>
      <Table aria-label={caption}>
        <TableHeader>
          <TableRow>{head.map((cell) => <TableHead key={cell}>{cell}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>{row.map((cell, column) => <TableCell key={column} className="tabular-nums">{cell}</TableCell>)}</TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  );
}

function useAnimation() {
  const reduced = useReducedMotion();
  return { isAnimationActive: !reduced, animationDuration: 500 } as const;
}

export function EvolutionCard({ data, ...state }: DataProps) {
  const animation = useAnimation();
  const points = evolution(data).filter((point) => point.grades.some((grade) => grade !== null));
  const subjects = data.subjects.map((subject, index) => ({ ...subject, key: `s${index}`, index })).filter((subject) => points.some((point) => point.grades[subject.index] !== null));
  if (points.length === 0 && !state.isLoading) return null;

  const config = Object.fromEntries(subjects.map((subject, order) => [subject.key, { label: subject.name, color: SERIES[order % SERIES.length] }])) satisfies ChartConfig;
  const rows = points.map((point) => ({
    label: `${clip(point.label, 10)} · ${shortDate(point.date)}`,
    ...Object.fromEntries(subjects.map((subject) => [subject.key, point.grades[subject.index]])),
  }));

  return (
    <StatisticsCard
      data={data}
      {...state}
      requestKey="statistics-evolution"
      content={(loading) => (
        <>
          <Heading loading={loading} title="Evolução das notas no semestre" description="Uma linha por disciplina, com as avaliações em ordem de data." />
          {loading ? (
            <Skeleton className="h-64 w-full rounded-[22px]" />
          ) : (
            <>
              <ChartContainer config={config} role="img" aria-label={`Notas de ${subjects.length} disciplinas em ${points.length} datas de avaliação. Os valores estão na tabela abaixo.`} className="aspect-auto h-64 w-full">
                <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: -18 }} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" tickFormatter={(value: string) => value.split(" · ")[1] ?? value} />
                  <YAxis domain={[0, 10]} ticks={[0, 2.5, 5, 7.5, 10]} tickLine={false} axisLine={false} width={44} />
                  <ReferenceLine y={data.passingScore ?? 7} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent className="flex-wrap" />} />
                  {subjects.map((subject) => (
                    <Line key={subject.key} dataKey={subject.key} type="monotone" stroke={`var(--color-${subject.key})`} strokeWidth={2.5} dot={{ r: 3.5 }} activeDot={{ r: 6 }} connectNulls {...animation} />
                  ))}
                </LineChart>
              </ChartContainer>
              <DataTable
                caption="Notas por avaliação e disciplina"
                head={["Avaliação", ...subjects.map((subject) => subject.name)]}
                rows={points.map((point) => [`${point.label} · ${shortDate(point.date)}`, ...subjects.map((subject) => (point.grades[subject.index] === null ? "—" : number(point.grades[subject.index] as number)))])}
              />
            </>
          )}
        </>
      )}
    />
  );
}

const averageConfig = { average: { label: "Média" } } satisfies ChartConfig;

export function AveragesCard({ data, ...state }: DataProps) {
  const animation = useAnimation();
  const passing = data.passingScore ?? 7;
  const bars = averageBars(data);
  if (bars.length === 0 && !state.isLoading) return null;

  return (
    <StatisticsCard
      data={data}
      {...state}
      requestKey="statistics-averages"
      content={(loading) => (
        <>
          <Heading loading={loading} title="Média por disciplina" description={`A linha tracejada é a média para aprovação (${number(passing)}).`} />
          {loading ? (
            <Skeleton className="h-64 w-full rounded-[22px]" />
          ) : (
            <>
              <ChartContainer
                config={averageConfig}
                role="img"
                aria-label={`Média de ${bars.length} disciplinas comparada à média para aprovação ${number(passing)}: ${bars.map((bar) => `${bar.name} ${number(bar.average)}`).join(", ")}.`}
                className="aspect-auto w-full"
                style={{ height: Math.max(160, bars.length * 44 + 40) }}
              >
                <BarChart data={bars} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} accessibilityLayer>
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" domain={[0, 10]} ticks={[0, 2.5, 5, 7.5, 10]} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={104} tickFormatter={(value: string) => clip(value, 14)} />
                  <ReferenceLine x={passing} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
                  <Bar dataKey="average" radius={8} barSize={20} {...animation}>
                    {bars.map((bar) => <Cell key={bar.id} fill={bar.average >= passing ? "var(--affirmative)" : "var(--destructive)"} />)}
                  </Bar>
                </BarChart>
              </ChartContainer>
              <DataTable caption="Média por disciplina" head={["Disciplina", "Média", "Situação"]} rows={bars.map((bar) => [bar.name, number(bar.average), bar.average >= passing ? "Na média" : "Abaixo da média"])} />
            </>
          )}
        </>
      )}
    />
  );
}

const deliveryConfig = {
  onTime: { label: "No prazo", color: "var(--chart-2)" },
  late: { label: "Atrasadas", color: "var(--chart-4)" },
} satisfies ChartConfig;

export function DeliveriesCard({ data, ...state }: DataProps) {
  const animation = useAnimation();
  const slices = deliverySlices(data);
  if (slices.length === 0 && !state.isLoading) return null;
  const total = data.deliveries.onTime + data.deliveries.late;
  const onTime = total > 0 ? (data.deliveries.onTime / total) * 100 : null;

  return (
    <StatisticsCard
      data={data}
      {...state}
      requestKey="statistics-deliveries"
      content={(loading) => (
        <>
          <Heading loading={loading} title="Entregas das tarefas" description="Tarefas concluídas ou vencidas neste período, pelo prazo." />
          {loading ? (
            <Skeleton className="mx-auto size-52 rounded-full" />
          ) : (
            <>
              <ChartContainer config={deliveryConfig} role="img" aria-label={`${data.deliveries.onTime} entregas no prazo e ${data.deliveries.late} atrasadas: ${percent(onTime)} no prazo.`} className="mx-auto aspect-square h-56">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="key" hideLabel />} />
                  <Pie data={slices} dataKey="value" nameKey="key" innerRadius="62%" outerRadius="92%" strokeWidth={3} stroke="var(--card)" startAngle={90} endAngle={-270} {...animation}>
                    {slices.map((slice) => <Cell key={slice.key} fill={`var(--color-${slice.key})`} />)}
                    <Label
                      position="center"
                      content={({ viewBox }) => {
                        if (!viewBox || !("cx" in viewBox)) return null;
                        return (
                          <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                            <tspan x={viewBox.cx} dy="-0.2em" className="fill-foreground text-2xl font-bold tabular-nums">{percent(onTime)}</tspan>
                            <tspan x={viewBox.cx} dy="1.6em" className="fill-muted-foreground text-xs">no prazo</tspan>
                          </text>
                        );
                      }}
                    />
                  </Pie>
                  <ChartLegend content={<ChartLegendContent nameKey="key" />} />
                </PieChart>
              </ChartContainer>
              <DataTable caption="Entregas por prazo" head={["Situação", "Tarefas"]} rows={slices.map((slice) => [deliveryConfig[slice.key].label, slice.value])} />
            </>
          )}
        </>
      )}
    />
  );
}
