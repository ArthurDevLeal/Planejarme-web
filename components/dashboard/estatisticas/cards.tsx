"use client";

import { useState, type ReactNode } from "react";
import { Card } from "../card";
import type { AsyncCardProps, CardRequest } from "../card-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SkeletonText,
  SkeletonHeader,
  SkeletonIcon,
  SkeletonBadge,
} from "../skeleton-parts";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { StatisticsPeriod } from "./data";
import {
  absenceUse,
  absenceStatus,
  evolution,
  insights,
  number,
  percent,
  summarize,
} from "./calculations";

interface DataProps extends AsyncCardProps {
  data: StatisticsPeriod;
}
const statusColor = (status: string) =>
  status === "Seguro" || status === "Já aprovado"
    ? "text-affirmative bg-affirmative/10"
    : status === "Crítico" || status === "Matematicamente reprovado"
      ? "text-destructive bg-destructive/10"
      : "text-foreground bg-chart-3/20";
function Text({
  loading,
  children,
  className,
}: {
  loading: boolean;
  children: ReactNode;
  className?: string;
}) {
  return loading ? (
    <SkeletonText className={cn(className, "text-transparent")}>
      {children}
    </SkeletonText>
  ) : (
    <p className={className}>{children}</p>
  );
}
function Heading({
  title,
  description,
  loading,
}: {
  title: string;
  description: string;
  loading: boolean;
}) {
  return loading ? (
    <SkeletonHeader title={title} description={description} />
  ) : (
    <Card.Header>
      <Card.Title>{title}</Card.Title>
      <Card.Description>{description}</Card.Description>
    </Card.Header>
  );
}
function StatisticsCard({
  requestKey,
  data,
  content,
  ...state
}: DataProps & {
  requestKey: CardRequest;
  content: (loading: boolean) => ReactNode;
}) {
  return (
    <Card
      {...state}
      requestKey={requestKey}
      isEmpty={state.isEmpty ?? (data.subjects.length === 0 ? true : undefined)}
      emptyMessage={state.emptyMessage ?? "Sem dados para este período."}
      skeleton={content(true)}
    >
      {content(false)}
    </Card>
  );
}
export function IndicatorCards({ data, ...state }: DataProps) {
  const s = summarize(data);
  const indicators = [
    {
      title: "CR do semestre",
      value: s.cr === null ? "Sem dados" : `${number(s.cr)} / 10`,
      description:
        s.cr === null
          ? "Sem médias disponíveis."
          : s.cr >= 7
            ? "Média geral acima da meta 7,0"
            : "Média geral abaixo da meta 7,0",
      detail: "Média ponderada pela carga horária",
    },
    {
      title: "Frequência global",
      value: percent(s.frequency),
      description: `${number(s.absences)}h de faltas / ${number(s.limit)}h de limite`,
      detail: `Presença sobre ${number(s.hours, 0)}h de carga horária`,
    },
    {
      title: "Entregas no prazo",
      value: percent(s.punctuality),
      description: `${data.deliveries.onTime} pontuais · ${data.deliveries.late} atrasadas`,
      detail: "Entre as entregas avaliadas",
    },
    {
      title: "Matérias seguras",
      value: `${s.safe} de ${s.total} (${percent(s.safePercent)})`,
      description: `${s.attention} em atenção · ${s.critical} em risco crítico`,
      detail: "Aprovação por nota e frequência segura",
    },
  ];
  return (
    <div className="grid grid-cols-1 gap-5 @min-[36rem]/dashboard:grid-cols-2 @min-[72rem]/dashboard:grid-cols-4">
      {indicators.map((indicator) => (
        <StatisticsCard
          key={indicator.title}
          data={data}
          {...state}
          requestKey="statistics-summary"
          content={(loading) => (
            <>
              {loading ? (
                <SkeletonHeader title={indicator.title} />
              ) : (
                <Card.Header>
                  <Card.Title>{indicator.title}</Card.Title>
                </Card.Header>
              )}
              <div className="flex flex-col gap-2">
                <Text
                  loading={loading}
                  className="text-2xl font-semibold tabular-nums"
                >
                  {indicator.value}
                </Text>
                <Text loading={loading} className="text-sm">
                  {indicator.description}
                </Text>
                <Text
                  loading={loading}
                  className="text-xs text-muted-foreground"
                >
                  {indicator.detail}
                </Text>
              </div>
            </>
          )}
        />
      ))}
    </div>
  );
}
export function PerformanceCard({ data, ...state }: DataProps) {
  const title = "Comparativo de desempenho por disciplina";
  const headers = [
    "Disciplina",
    "Média atual",
    "Carga horária",
    "Status de aprovação",
    "Rendimento · meta 7,0",
  ];
  function rows(loading: boolean) {
    return (
      <>
        <TableHeader>
          <TableRow>
            {headers.map((h) => (
              <TableHead key={h}>
                {loading ? <SkeletonText>{h}</SkeletonText> : h}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.subjects.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="max-w-64 whitespace-normal font-medium">
                {loading ? <SkeletonText>{s.name}</SkeletonText> : s.name}
              </TableCell>
              <TableCell>
                {loading ? (
                  <SkeletonText>
                    {s.average === null
                      ? "Sem dados"
                      : `${number(s.average)} / 10`}
                  </SkeletonText>
                ) : s.average === null ? (
                  "Sem dados"
                ) : (
                  `${number(s.average)} / 10`
                )}
              </TableCell>
              <TableCell>
                {loading ? (
                  <SkeletonText>{s.hours}h</SkeletonText>
                ) : (
                  `${s.hours}h`
                )}
              </TableCell>
              <TableCell>
                {loading ? (
                  <SkeletonBadge>{s.approval}</SkeletonBadge>
                ) : (
                  <Badge className={statusColor(s.approval)}>
                    {s.approval}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="min-w-48">
                {loading ? (
                  <Skeleton className="h-2 w-full rounded-full" />
                ) : (
                  <div
                    className="relative h-2 rounded-full bg-foreground/10"
                    role="meter"
                    aria-label={`Rendimento de ${s.name}; meta 7,0`}
                    aria-valuemin={0}
                    aria-valuemax={10}
                    aria-valuenow={s.average ?? undefined}
                    aria-valuetext={
                      s.average === null
                        ? "Sem dados"
                        : `${number(s.average)} de 10`
                    }
                  >
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-primary"
                      style={{
                        width: `${Math.min(100, Math.max(0, (s.average ?? 0) * 10))}%`,
                      }}
                    />
                    <span
                      className="absolute -top-1 h-4 w-0.5 bg-foreground"
                      style={{ left: "70%" }}
                    />
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </>
    );
  }
  return (
    <StatisticsCard
      data={data}
      {...state}
      requestKey="statistics-table"
      content={(loading) => (
        <>
          <Heading
            loading={loading}
            title={title}
            description="Médias na escala de 0 a 10. Os status de aprovação são demonstrativos."
          />
          {loading ? (
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[780px] text-sm">
                {rows(true)}
              </table>
            </div>
          ) : (
            <Table className="min-w-[780px]" aria-label={title}>
              {rows(false)}
            </Table>
          )}
        </>
      )}
    />
  );
}
export function AbsencesCard({ data, ...state }: DataProps) {
  return (
    <StatisticsCard
      data={data}
      {...state}
      requestKey="statistics-absences"
      content={(loading) => (
        <>
          <Heading
            loading={loading}
            title="Distribuição do limite de faltas"
            description="Consumo do limite permitido, e não percentual de presença."
          />
          <div className="flex flex-col gap-5">
            {data.subjects.map((s) => {
              const status = absenceStatus(s);
              const used = absenceUse(s);
              return (
                <div key={s.id} className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Text
                      loading={loading}
                      className="min-w-0 text-sm font-medium"
                    >
                      {s.name}
                    </Text>
                    {loading ? (
                      <SkeletonBadge>{status}</SkeletonBadge>
                    ) : (
                      <Badge className={statusColor(status)}>{status}</Badge>
                    )}
                  </div>
                  {loading ? (
                    <Skeleton className="h-2 w-full rounded-full" />
                  ) : (
                    <div
                      className="h-2 rounded-full bg-foreground/10"
                      role="meter"
                      aria-label={`Limite de faltas utilizado em ${s.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={
                        used === null ? undefined : Math.min(100, used)
                      }
                      aria-valuetext={percent(used)}
                    >
                      <div
                        className={cn(
                          "h-full rounded-full",
                          status === "Crítico"
                            ? "bg-destructive"
                            : status === "Atenção"
                              ? "bg-chart-3"
                              : "bg-affirmative",
                        )}
                        style={{
                          width: `${Math.min(100, Math.max(0, used ?? 0))}%`,
                        }}
                      />
                    </div>
                  )}
                  <Text
                    loading={loading}
                    className="text-xs text-muted-foreground"
                  >
                    {percent(used)} utilizado · {number(s.absenceHours)}h de{" "}
                    {number(s.absenceLimit)}h
                  </Text>
                </div>
              );
            })}
          </div>
          <Text loading={loading} className="text-xs text-muted-foreground">
            Seguro: abaixo de 60% · Atenção: 60% a menos de 90% · Crítico: 90%
            ou mais
          </Text>
        </>
      )}
    />
  );
}
const seriesColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
];
export function EvolutionCard({ data, ...state }: DataProps) {
  const [selected, setSelected] = useState(0);
  const points = evolution(data);
  const active = points[Math.min(selected, Math.max(0, points.length - 1))];
  const x = (i: number) => 38 + i * (336 / Math.max(1, points.length - 1));
  const y = (grade: number) => 202 - grade * 17;
  return (
    <StatisticsCard
      data={data}
      {...state}
      requestKey="statistics-evolution"
      content={(loading) => (
        <>
          <Heading
            loading={loading}
            title="Evolução das notas no semestre"
            description="Avaliações em ordem cronológica. Lacunas indicam avaliações não realizadas."
          />
          <div
            className="min-w-0 overflow-x-auto"
            {...(!loading
              ? {
                  tabIndex: 0,
                  role: "region",
                  "aria-label": "Gráfico de notas com rolagem horizontal",
                }
              : {})}
          >
            {loading ? (
              <svg
                className="h-[260px] w-full min-w-[400px] animate-pulse motion-reduce:animate-none text-foreground/10"
                viewBox="0 0 400 240"
                aria-hidden="true"
              >
                {[32, 74, 117, 159, 202].map((y) => (
                  <path
                    key={y}
                    d={`M38 ${y} H374`}
                    stroke="currentColor"
                    strokeWidth={3}
                  />
                ))}
                {data.subjects.map((s, series) => {
                  let previous = false;
                  const path = points
                    .flatMap((point, i) => {
                      const grade = point.grades[series];
                      if (grade === null) {
                        previous = false;
                        return [];
                      }
                      const segment = `${previous ? "L" : "M"}${x(i)},${y(grade)}`;
                      previous = true;
                      return [segment];
                    })
                    .join(" ");
                  return (
                    <g key={s.id}>
                      <path
                        d={path}
                        stroke="currentColor"
                        strokeWidth={7}
                        fill="none"
                      />
                      {points.map((point, i) =>
                        point.grades[series] === null ? null : (
                          <circle
                            key={point.date}
                            cx={x(i)}
                            cy={y(point.grades[series]!)}
                            r={6}
                            fill="currentColor"
                          />
                        ),
                      )}
                    </g>
                  );
                })}
                {points.map((point, i) => (
                  <rect
                    key={point.date}
                    x={x(i) - 16}
                    y={216}
                    width={32}
                    height={12}
                    rx={5}
                    fill="currentColor"
                  />
                ))}
              </svg>
            ) : (
              <svg
                className="h-[260px] w-full min-w-[400px]"
                viewBox="0 0 400 240"
                role="img"
                aria-label="Evolução das notas de 0 a 10. Consulte os valores pelas avaliações abaixo."
              >
                {[0, 2.5, 5, 7.5, 10].map((grade) => (
                  <g key={grade}>
                    <line
                      x1={38}
                      x2={374}
                      y1={y(grade)}
                      y2={y(grade)}
                      stroke="var(--border)"
                    />
                    <text
                      x={28}
                      y={y(grade) + 4}
                      textAnchor="end"
                      fontSize={12}
                      fill="var(--foreground)"
                    >
                      {number(grade)}
                    </text>
                  </g>
                ))}
                {data.subjects.map((subject, series) => {
                  const paths: string[] = [];
                  let previous = false;
                  points.forEach((point, i) => {
                    const grade = point.grades[series];
                    if (grade === null) {
                      previous = false;
                      return;
                    }
                    paths.push(`${previous ? "L" : "M"}${x(i)},${y(grade)}`);
                    previous = true;
                  });
                  return (
                    <g key={subject.id} stroke={seriesColors[series % 4]}>
                      <path
                        d={paths.join(" ")}
                        fill="none"
                        strokeWidth={2.5}
                        strokeDasharray={series >= 4 ? "5 4" : undefined}
                      />
                      {points.map((point, i) =>
                        point.grades[series] === null ? null : (
                          <circle
                            key={point.date}
                            cx={x(i)}
                            cy={y(point.grades[series]!)}
                            r={3.5}
                            fill={seriesColors[series % 4]}
                          />
                        ),
                      )}
                    </g>
                  );
                })}
                {points.map((point, i) => (
                  <text
                    key={point.date}
                    x={x(i)}
                    y={226}
                    textAnchor="middle"
                    fontSize={12}
                    fill="var(--foreground)"
                  >
                    {point.label}
                  </text>
                ))}
              </svg>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {data.subjects.map((s, i) => (
              <div
                key={s.id}
                className="flex min-w-0 items-center gap-2 text-xs"
              >
                {loading ? (
                  <SkeletonIcon className="h-1 w-5" />
                ) : (
                  <span
                    className={cn(
                      "w-5 shrink-0 border-t-2",
                      i >= 4 && "border-dashed",
                    )}
                    style={{ borderColor: seriesColors[i % 4] }}
                  />
                )}
                <Text loading={loading}>{s.name}</Text>
              </div>
            ))}
          </div>
          <div
            className="flex flex-wrap gap-2"
            aria-label={loading ? undefined : "Consulte as notas por avaliação"}
          >
            {points.map((point, i) =>
              loading ? (
                <SkeletonText
                  key={point.date}
                  className="flex min-h-11 items-center rounded-full border border-transparent px-3 text-sm"
                >
                  {point.label} ·{" "}
                  {point.date.slice(5).split("-").reverse().join("/")}
                </SkeletonText>
              ) : (
                <button
                  key={point.date}
                  type="button"
                  onClick={() => setSelected(i)}
                  onFocus={() => setSelected(i)}
                  onMouseEnter={() => setSelected(i)}
                  aria-pressed={active?.date === point.date}
                  aria-controls={`statistics-evolution-tooltip-${data.id}`}
                  className={cn(
                    "min-h-11 rounded-full border px-3 text-sm",
                    active?.date === point.date &&
                      "border-primary bg-primary/15",
                  )}
                >
                  {point.label} ·{" "}
                  {point.date.slice(5).split("-").reverse().join("/")}
                </button>
              ),
            )}
          </div>
          <div
            id={loading ? undefined : `statistics-evolution-tooltip-${data.id}`}
            className="min-h-20 rounded-2xl bg-foreground/5 p-3 text-xs"
            aria-live={loading ? undefined : "polite"}
          >
            <Text loading={loading} className="font-semibold">
              {active
                ? `${active.label} · ${active.date.split("-").reverse().join("/")}`
                : "Sem avaliações disponíveis"}
            </Text>
            <div className="mt-2 grid gap-1 @sm/card:grid-cols-2">
              {data.subjects.map((s, i) => (
                <Text key={s.id} loading={loading}>
                  {s.name}:{" "}
                  {active?.grades[i] == null
                    ? "Não realizada"
                    : number(active.grades[i]!)}
                </Text>
              ))}
            </div>
          </div>
        </>
      )}
    />
  );
}
export function InsightsCard({ data, ...state }: DataProps) {
  const messages = insights(data);
  return (
    <StatisticsCard
      data={data}
      {...state}
      requestKey="statistics-insights"
      content={(loading) => (
        <>
          <Heading
            loading={loading}
            title="Insights do semestre"
            description="Diagnóstico local baseado nos dados demonstrativos do período selecionado."
          />
          <div className="flex flex-col gap-5">
            {messages.length ? (
              messages.map((message, i) => (
                <Text key={i} loading={loading} className="text-sm">
                  {message.text}
                </Text>
              ))
            ) : (
              <Text loading={loading} className="text-sm text-muted-foreground">
                Nenhum alerta ou destaque para este período. Continue
                acompanhando seu desempenho.
              </Text>
            )}
          </div>
        </>
      )}
    />
  );
}
