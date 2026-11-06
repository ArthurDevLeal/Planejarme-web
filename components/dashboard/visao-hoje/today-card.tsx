"use client";
import Link from "next/link";
import { useState } from "react";
import { IconAlertTriangle } from "@tabler/icons-react";
import type { RenderCheckbox } from "./checkboxes";
import type { AsyncCardProps } from "../card-state";
import type { RecordType } from "../new-record/config";
import { ScheduleSkeleton, TasksSkeleton } from "../skeletons/overview";
import { VerdictLine, type Verdict } from "./verdict";
import { Dashboard } from "@/components/dashboard";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { cn } from "@/lib/utils";

export interface ClassItem {
  id: string;
  time: string;
  subject: string;
  detail: string;
  attended?: boolean;
  timePending?: boolean;
  startPending?: boolean;
  isPending?: boolean;
}

export interface WeekDay {
  date: string;
  label: string;
  heading: string;
  dayNumber: number;
  classes: ClassItem[];
}

export interface Assignment {
  id: string;
  title: string;
  detail: string;
  done?: boolean;
  kind?: "task" | "evaluation";
  isPending?: boolean;
}

export interface AssignmentGroup {
  id: string;
  dueDate: string;
  items: Assignment[];
  total?: number;
}

interface ScheduleCardProps extends AsyncCardProps {
  classes: ClassItem[];
  week: WeekDay[];
  verdict: Verdict;
  onRecord: (record: RecordType) => void;
  renderAttendance: RenderCheckbox<ClassItem>;
}

interface TasksCardProps extends AsyncCardProps {
  overdue: Assignment[];
  groups: AssignmentGroup[];
  verdict: Verdict;
  onRecord: (record: RecordType) => void;
  renderTask: RenderCheckbox<Assignment>;
}

function TaskRow({ item, renderTask }: { item: Assignment; renderTask: RenderCheckbox<Assignment> }) {
  return (
    <li className="flex items-center gap-2">
      {item.kind !== "evaluation" && renderTask(item)}
      <div className="min-w-0">
        <p className="font-medium">{item.title}</p>
        <p className="text-muted-foreground text-xs">{item.detail}</p>
      </div>
    </li>
  );
}

function DayLabel({ day, isToday }: { day: WeekDay; isToday: boolean }) {
  const count = day.classes.length;
  return (
    <span className="flex flex-col items-center gap-0.5">
      <span className={cn("text-xs leading-4", isToday && "font-semibold text-primary")}>{day.label}</span>
      <span className="text-base font-bold leading-5 tabular-nums">{day.dayNumber}</span>
      <span aria-hidden="true" className="flex h-1.5 gap-0.5">
        {Array.from({ length: Math.min(count, 3) }, (_, i) => <span key={i} className="size-1.5 rounded-full bg-primary" />)}
      </span>
      <span className="sr-only">{count ? `, ${count} ${count === 1 ? "aula" : "aulas"}` : ", sem aulas"}</span>
    </span>
  );
}

function ClassRow({ item, renderAttendance }: { item: ClassItem; renderAttendance?: RenderCheckbox<ClassItem> }) {
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
      <p className={cn("shrink-0 font-bold tabular-nums", item.startPending ? "text-sm text-[#9A5300]" : "text-lg text-primary")}>
        {item.startPending ? "Sem hora" : item.time}
        {item.timePending && <Link href="/dashboard/tarefas/calendario" aria-label={`Definir horário de ${item.subject}`} title="Horário pendente. Defina no calendário."><IconAlertTriangle className="ml-1 inline size-4 text-[#9A5300]" /></Link>}
      </p>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{item.subject}</p>
        {item.detail && <p className="text-xs text-muted-foreground">{item.detail}</p>}
      </div>
      {renderAttendance?.(item)}
    </li>
  );
}

export function ScheduleCard({ classes, week, verdict, onRecord, renderAttendance, ...state }: ScheduleCardProps) {
  const [picked, setPicked] = useState<string | null>(null);
  // Abre no primeiro dia com aula: em dia livre, a pessoa já vê o que vem depois.
  const day = week.find((item) => item.date === picked) ?? week.find((item) => item.classes.length) ?? week[0];
  const isToday = day?.date === week[0]?.date;
  const rows = isToday ? classes : day?.classes ?? [];
  const hasGrade = week.some((item) => item.classes.length);

  return (
    <Dashboard.Card
      {...state}
      requestKey="today"
      aria-labelledby="schedule-card-title"
      skeleton={<ScheduleSkeleton classes={classes} />}
    >
      <Dashboard.Card.Title id="schedule-card-title">Aulas de hoje</Dashboard.Card.Title>
      <VerdictLine verdict={verdict} onRecord={onRecord} />

      {hasGrade && day && (
        <>
          <SegmentedSwitch
            aria-label="Aulas dos próximos 7 dias"
            value={day.date}
            onValueChange={setPicked}
            options={week.map((item, index) => ({ value: item.date, label: <DayLabel day={item} isToday={index === 0} /> }))}
            className="w-full flex-nowrap [&_button]:basis-0 [&_button]:px-0 [&_button]:py-2"
          />
          <section aria-live="polite" className="flex min-w-0 flex-col gap-3">
            <h3 className="text-xs font-medium text-muted-foreground">{day.heading}</h3>
            {rows.length ? (
              <ul key={day.date} className="grid grid-cols-1 gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300 @lg/card:grid-cols-2">
                {rows.map((item) => <ClassRow key={item.id} item={item} renderAttendance={isToday ? renderAttendance : undefined} />)}
              </ul>
            ) : (
              <p key={day.date} className="text-sm text-muted-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">Sem aulas neste dia.</p>
            )}
          </section>
        </>
      )}

      <Dashboard.Card.Footer>
        <Link href="/dashboard/tarefas/calendario">Ver calendário</Link>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}

export function TasksCard({ overdue, groups, verdict, onRecord, renderTask, ...state }: TasksCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="today-tasks"
      aria-labelledby="tasks-card-title"
      skeleton={<TasksSkeleton />}
    >
      <Dashboard.Card.Title id="tasks-card-title">Tarefas</Dashboard.Card.Title>

      {overdue.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="text-xs font-semibold text-destructive">Atrasadas ({overdue.length})</h3>
          <ul className="flex flex-col gap-4">
            {overdue.slice(0, 4).map((item) => <TaskRow key={item.id} item={item} renderTask={renderTask} />)}
          </ul>
        </section>
      )}

      {groups.length > 0 ? (
        <section className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
          {groups.map((group) => (
            <div key={group.id} className="flex min-w-0 flex-col gap-3">
              <h3 className="text-xs font-medium text-muted-foreground">
                Até {group.dueDate}{group.total !== undefined && ` (${group.total})`}
              </h3>
              <ul className="flex flex-col gap-4">
                {group.items.map((item) => <TaskRow key={item.id} item={item} renderTask={renderTask} />)}
              </ul>
            </div>
          ))}
        </section>
      ) : overdue.length === 0 && (
        <VerdictLine verdict={verdict} onRecord={onRecord} />
      )}

      <Dashboard.Card.Footer>
        <Link href="/dashboard/tarefas/pendencias">Ver todas as pendências</Link>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
