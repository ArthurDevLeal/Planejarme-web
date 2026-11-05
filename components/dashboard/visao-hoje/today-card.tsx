import Link from "next/link";
import { IconAlertTriangle } from "@tabler/icons-react";
import type { RenderCheckbox } from "./checkboxes";
import type { AsyncCardProps } from "../card-state";
import { ScheduleSkeleton, TasksSkeleton } from "../skeletons/overview";
import { Dashboard } from "@/components/dashboard";

export interface ClassItem {
  id: string;
  time: string;
  subject: string;
  detail: string;
  attended?: boolean;
  timePending?: boolean;
  isPending?: boolean;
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
  nextClass: string | null;
  renderAttendance: RenderCheckbox<ClassItem>;
}

interface TasksCardProps extends AsyncCardProps {
  overdue: Assignment[];
  groups: AssignmentGroup[];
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

export function ScheduleCard({ classes, nextClass, renderAttendance, ...state }: ScheduleCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="today"
      aria-labelledby="schedule-card-title"
      skeleton={<ScheduleSkeleton classes={classes} />}
    >
      <Dashboard.Card.Title id="schedule-card-title">Aulas de hoje</Dashboard.Card.Title>

      {classes.length ? (
        <ul className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
          {classes.map((c) => (
            <li key={c.id} className="flex items-center gap-2 min-w-0">
              <p className="text-lg font-bold text-primary tabular-nums">{c.time}{c.timePending && <Link href="/dashboard/tarefas/calendario" aria-label={`Definir horário de ${c.subject}`} title="Horário pendente. Defina no calendário."><IconAlertTriangle className="ml-1 inline size-4 text-destructive" /></Link>}</p>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.subject}</p>
                <p className="text-muted-foreground text-xs">{c.detail}</p>
              </div>
              {renderAttendance(c)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          {nextClass ? <>Sem aulas hoje. Próxima: <span className="font-semibold text-foreground">{nextClass}</span></> : "Nenhuma aula cadastrada."}
        </p>
      )}

      <Dashboard.Card.Footer>
        <Link href="/dashboard/tarefas/calendario">Ver calendário</Link>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}

export function TasksCard({ overdue, groups, renderTask, ...state }: TasksCardProps) {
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
        <p className="text-sm text-muted-foreground">Nenhuma tarefa para os próximos dias.</p>
      )}

      <Dashboard.Card.Footer>
        <Link href="/dashboard/tarefas/pendencias">Ver todas as pendências</Link>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
