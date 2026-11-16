"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { useReducedMotion } from "motion/react";
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import {
  IconArrowLeft,
  IconCalendarPlus,
  IconFilesFilled,
  IconListCheckFilled,
  IconNotes,
  IconPlus,
  IconShare,
} from "@tabler/icons-react";
import { disciplinesApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { Dashboard } from "@/components/dashboard";
import { useArquivosContext } from "@/components/dashboard/arquivos/visao-geral/context";
import { DriveBrowser } from "@/components/dashboard/arquivos/drive/drive-browser";
import { NewRecord } from "@/components/dashboard/new-record";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { disciplineAverage } from "@/hooks/today-dashboard-data";
import { useApiQuery } from "@/hooks/use-api";
import { useDisciplinesPage } from "@/hooks/use-disciplines-page";
import { useCreateEvaluation } from "@/hooks/use-evaluations";
import { useCreateTask } from "@/hooks/use-tasks";
import { useUserContext } from "@/hooks/use-user";
import { calculateAbsenceLimit, calculateAbsenceRisk } from "@/lib/absence-rules";
import { endOfAcademicDay } from "@/lib/academic-date";
import { upgradeAction } from "@/lib/api-errors";
import { formatTaskDueDate, getTaskDateKey, PRIORITY_LABEL } from "@/lib/pendencias-helpers";
import { cn } from "@/lib/utils";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import type { Evaluation } from "@/schemas/dashboard/evaluation-schema";
import type { EvaluationFormValues } from "@/schemas/dashboard/forms/evaluation-form-schema";
import type { TaskFormValues } from "@/schemas/dashboard/forms/task-form-schema";
import type { Task } from "@/schemas/dashboard/task-schema";
import { ApiException } from "@/types/api";
import { QuizHistory } from "@/components/dashboard/simulado/history";
import { QuizAction } from "@/components/dashboard/simulado/quiz-action";
import { isQuizOfferable } from "@/lib/quiz-offer";
import { DisciplineAbsenceCalendar } from "./absence-calendar";
import { ClassLink } from "./class-link";
import { RuleDialog } from "./rule-dialog";
import { HowWeGotHere, RuleButton, SituationLine, SituationPair } from "./situation";

const TABS = [
  { id: "avaliacoes", label: "Avaliações" },
  { id: "tarefas", label: "Tarefas" },
  { id: "materiais", label: "Materiais e pastas" },
  { id: "horarios", label: "Horários e presença" },
  { id: "compartilhamento", label: "Compartilhamento" },
] as const;
type TabId = (typeof TABS)[number]["id"];
type Adding = "evaluation" | "task" | "material";

const ADDING = {
  evaluation: { title: "Lançar nota", description: "A nota entra direto nesta disciplina." },
  task: { title: "Nova tarefa", description: "A tarefa já fica ligada a esta disciplina." },
  material: { title: "Novo material", description: "Envie um arquivo ou salve um link desta disciplina." },
} satisfies Record<Adding, { title: string; description: string }>;

const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const grade = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const day = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });
const failure = (error: unknown, fallback: string) => (error instanceof ApiException ? error.message : fallback);

function Well({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1 rounded-[22px] bg-foreground/[0.035] p-4", className)}>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 py-2">
      <p className="text-sm text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}

const chartConfig = { score: { label: "Nota", color: "var(--chart-1)" } } satisfies ChartConfig;

function GradesChart({ evaluations, passingScore }: { evaluations: Evaluation[]; passingScore: number }) {
  const reducedMotion = useReducedMotion();
  const graded = evaluations.filter((item) => item.score !== null);
  if (graded.length === 0) return <Empty>Lance a primeira nota para ver a evolução aqui.</Empty>;

  const data = graded.map((item) => ({ title: item.title, score: item.score as number }));
  const summary = `Notas em ordem de data: ${graded.map((item) => `${item.title} ${grade(item.score as number)}`).join(", ")}. Média para aprovação: ${grade(passingScore)}.`;

  return (
    <ChartContainer config={chartConfig} role="img" aria-label={summary} className="aspect-auto h-56 w-full">
      <LineChart data={data} margin={{ top: 12, right: 16, bottom: 0, left: -16 }} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="title" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" tickFormatter={(value: string) => (value.length > 12 ? `${value.slice(0, 11)}…` : value)} />
        <YAxis domain={[0, 10]} ticks={[0, 2.5, 5, 7.5, 10]} tickLine={false} axisLine={false} width={44} />
        <ReferenceLine y={passingScore} stroke="var(--muted-foreground)" strokeDasharray="4 4" label={{ value: `Aprovação ${grade(passingScore)}`, position: "insideTopRight", fill: "var(--muted-foreground)", fontSize: 11 }} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line dataKey="score" type="monotone" stroke="var(--color-score)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--color-score)" }} activeDot={{ r: 6 }} isAnimationActive={!reducedMotion} animationDuration={500} />
      </LineChart>
    </ChartContainer>
  );
}

function EvaluationsTab({ evaluations, passingScore, onAdd, disciplineId, today }: { evaluations: Evaluation[]; passingScore: number; onAdd: () => void; disciplineId: string; today: string }) {
  // Simulado a qualquer hora; perto de uma prova ele também aparece na linha dela.
  const practice = (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">Treine com questões feitas a partir dos materiais desta disciplina.</p>
      <QuizAction disciplineId={disciplineId} className="max-md:h-11" />
    </div>
  );
  if (evaluations.length === 0) {
    return <>{practice}<Empty action={<Button variant="outline" onClick={onAdd}><IconNotes /> Lançar nota</Button>}>Nenhuma avaliação nesta disciplina ainda.</Empty></>;
  }
  return (
    <>
      {practice}
      <ul className="flex flex-col gap-2">
        {evaluations.map((item) => (
          <li key={item.id} className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{day(item.date)} · peso {item.weight.toLocaleString("pt-BR")}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {isQuizOfferable(item, today) && <QuizAction disciplineId={disciplineId} evaluationId={item.id} evaluationTitle={item.title} size="sm" className="max-md:h-11 max-md:px-4" />}
              <p className={cn("text-2xl font-bold tracking-tight tabular-nums", item.score === null ? "text-muted-foreground" : item.score >= passingScore ? "text-affirmative" : "text-destructive")}>
                {item.score === null ? <span className="text-sm font-medium">Sem nota</span> : grade(item.score)}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <QuizHistory disciplineId={disciplineId} />
    </>
  );
}

function TasksTab({ tasks, today, onAdd }: { tasks: Task[]; today: string; onAdd: () => void }) {
  if (tasks.length === 0) {
    return <Empty action={<Button variant="outline" onClick={onAdd}><IconListCheckFilled /> Nova tarefa</Button>}>Nenhuma tarefa ligada a esta disciplina.</Empty>;
  }
  return (
    <>
      <ul className="flex flex-col gap-2">
        {tasks.map((task) => {
          const done = task.status === "COMPLETED";
          const late = !done && getTaskDateKey(task.dueDate) < today;
          return (
            <li key={task.id} className="flex min-w-0 items-center justify-between gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
              <div className="min-w-0">
                <p className={cn("truncate text-sm font-semibold", done && "text-muted-foreground line-through")}>{task.title}</p>
                <p className={cn("text-xs", late ? "text-destructive" : "text-muted-foreground")}>
                  {done ? "Concluída" : formatTaskDueDate(task.dueDate, today, false)} · prioridade {(PRIORITY_LABEL[task.priority] ?? task.priority).toLowerCase()}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-[13px] font-semibold text-primary"><Link href="/dashboard/tarefas/pendencias" className="underline-offset-4 hover:underline">Abrir o quadro de pendências</Link></p>
    </>
  );
}

function MaterialsTab({ discipline }: { discipline: Discipline }) {
  const { setUploadPlace } = useArquivosContext();
  // O envio pelo card cai nesta disciplina, como acontece ao abrir a pasta dela em Meus arquivos.
  useEffect(() => setUploadPlace({ kind: "discipline", id: discipline.id }), [discipline.id, setUploadPlace]);
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Dashboard.Arquivos.Upload />
      <DriveBrowser place={{ kind: "discipline", id: discipline.id }} />
    </div>
  );
}

function ScheduleTab({ discipline, absences, limit, onRegister }: { discipline: Discipline; absences: number; limit: number; onRegister: () => void }) {
  const schedules = [...(discipline.schedules ?? [])].sort((a, b) => a.dayOfWeek - b.dayOfWeek);
  const marked = schedules
    .flatMap((schedule) => (schedule.attendances ?? []).map((item) => ({ ...item, time: schedule.startTime })))
    .sort((a, b) => b.date.localeCompare(a.date));
  if (schedules.length === 0) {
    return <Empty action={<Button variant="outline" nativeButton={false} render={<Link href="/dashboard/tarefas/calendario" />}>Definir no calendário</Button>}>Esta disciplina ainda não tem horário de aula.</Empty>;
  }
  return (
    <div className="flex flex-col gap-5">
      <ul className="grid grid-cols-1 gap-2 @lg/card:grid-cols-2">
        {schedules.map((schedule) => (
          <li key={schedule.id} className="rounded-[22px] bg-foreground/[0.035] p-4">
            <p className="text-sm font-semibold">{WEEKDAYS[schedule.dayOfWeek]}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{schedule.startTime ? `${schedule.startTime}${schedule.endTime ? ` às ${schedule.endTime}` : ""}` : "Horário não informado"}</p>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground tabular-nums">{absences}</span> de {limit} faltas permitidas.</p>
        <Button variant="outline" onClick={onRegister} disabled={discipline.workloadHours > 0 && absences >= discipline.workloadHours}><IconCalendarPlus /> Registrar falta</Button>
      </div>
      {marked.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm">
          {marked.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 border-t border-foreground/[0.06] py-2 first:border-t-0">
              <span className="tabular-nums">{day(`${item.date.slice(0, 10)}T12:00:00Z`)}{item.time ? ` · ${item.time}` : ""}</span>
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", item.attended ? "bg-affirmative/12 text-affirmative" : "bg-destructive/12 text-[#C62F35]")}>{item.attended ? "Presença" : "Falta"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SharingTab({ discipline }: { discipline: Discipline }) {
  const { shares, drive, folders, documentMaterials } = useArquivosContext();
  const inside = new Set([
    `discipline:${discipline.id}`,
    ...folders.filter((folder) => folder.disciplineId === discipline.id).map((folder) => `folder:${folder.id}`),
    ...documentMaterials.filter((material) => material.disciplineId === discipline.id).map((material) => `material:${material.id}`),
  ]);
  const isHere = ({ target }: { target: { kind: string; id: string } }) => inside.has(`${target.kind}:${target.id}`);
  const links = (shares?.links ?? []).filter(isHere);
  const invites = (shares?.invites ?? []).filter(isHere);
  const share = () => drive.share({ kind: "discipline", id: discipline.id, name: discipline.name });

  return (
    <div className="flex flex-col gap-4">
      <ClassLink disciplineId={discipline.id} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Quem recebe vê os materiais e as pastas desta disciplina. Notas, faltas e tarefas não são compartilhadas.</p>
        <Button variant="outline" onClick={share}><IconShare /> Compartilhar disciplina</Button>
      </div>
      {links.length + invites.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nada desta disciplina está compartilhado.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {links.map((link) => (
            <li key={link.id} className="flex min-w-0 items-center justify-between gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
              <div className="min-w-0"><p className="truncate text-sm font-semibold">{link.target.name}</p><p className="text-xs text-muted-foreground">Link ativo até {day(link.expiresAt)}</p></div>
              <Button variant="ghost" size="sm" onClick={() => drive.share(link.target)}>Gerenciar</Button>
            </li>
          ))}
          {invites.map((invite) => (
            <li key={invite.id} className="flex min-w-0 items-center justify-between gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
              <div className="min-w-0"><p className="truncate text-sm font-semibold">{invite.target.name}</p><p className="truncate text-xs text-muted-foreground">Convite para {invite.email}</p></div>
              <Button variant="ghost" size="sm" onClick={() => drive.share(invite.target)}>Gerenciar</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BackLink() {
  return <Button variant="secondary" nativeButton={false} render={<Link href="/dashboard/disciplinas" />}><IconArrowLeft /> Disciplinas</Button>;
}

export function DisciplineDetail({ id }: { id: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const wanted = params.get("aba");
  const tab: TabId = TABS.find((item) => item.id === wanted)?.id ?? "avaliacoes";

  // A busca por id responde 403/404 para disciplina alheia ou apagada e diz de qual semestre ela é.
  const lookup = useApiQuery(routes.disciplines.byId(id), disciplinesApi.get);
  const screen = useDisciplinesPage(lookup.data?.semesterId ?? undefined);
  const { context } = useUserContext();
  const { createTask: saveTask, isCreating: savingTask } = useCreateTask();
  const { createEvaluation: saveEvaluation, isCreating: savingEvaluation } = useCreateEvaluation();
  const [adding, setAdding] = useState<Adding | null>(null);
  const [ruleOpen, setRuleOpen] = useState(false);

  const discipline = screen.disciplines.find((item) => item.id === id);

  if (lookup.error && [403, 404].includes(lookup.error.status)) {
    return (
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        <Dashboard.Header headerTitle="Disciplina não encontrada" message="Ela pode ter sido apagada ou pertencer a outra conta." Actions={<BackLink />} />
        <Dashboard.Card><Empty action={<BackLink />}>Não encontramos esta disciplina na sua conta.</Empty></Dashboard.Card>
      </div>
    );
  }
  if (!discipline) {
    const message = lookup.error?.message ?? screen.error;
    return (
      <div className="flex h-full min-h-0 w-full flex-col gap-4" aria-busy={!message}>
        <Dashboard.Header headerTitle={lookup.data?.name ?? "Disciplina"} Actions={<BackLink />} />
        {message ? (
          <p role="alert" className="rounded-3xl bg-destructive/10 px-5 py-3 text-sm text-destructive">{message}</p>
        ) : (
          <>
            <span role="status" className="sr-only">Carregando disciplina</span>
            <Dashboard.Card><div className="grid grid-cols-1 gap-3 @lg/card:grid-cols-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-24 rounded-[22px]" />)}</div></Dashboard.Card>
            <Dashboard.Card><Skeleton className="h-56 rounded-[22px]" /></Dashboard.Card>
          </>
        )}
      </div>
    );
  }

  const { user, today } = screen;
  const semester = context?.semesters?.find((item) => item.id === discipline.semesterId)?.name;
  const evaluations = [...(discipline.evaluations ?? [])].sort((a, b) => a.date.localeCompare(b.date));
  const tasks = screen.tasks.filter((task) => task.disciplineId === id);
  const average = disciplineAverage(discipline);
  const limit = calculateAbsenceLimit(discipline.workloadHours, user.maxAbsencePct);
  const risk = calculateAbsenceRisk(discipline.absences, limit);
  const next = evaluations.find((item) => item.score === null && getTaskDateKey(item.date) >= today);
  const option = [{ id: discipline.id, name: discipline.name }];

  async function createTask(values: TaskFormValues) {
    try {
      await saveTask({ ...values, userId: user.id, dueDate: endOfAcademicDay(values.dueDate), priority: values.priority.toUpperCase(), status: "PENDING" });
      await screen.refetch();
      toast.add({ type: "success", title: "Tarefa criada!" });
      return true;
    } catch (error) {
      toast.add({ type: "error", title: "Não foi possível salvar", description: failure(error, "A tarefa não foi criada."), ...upgradeAction(error) });
      return false;
    }
  }
  async function createEvaluation(values: EvaluationFormValues) {
    try {
      await saveEvaluation({ ...values, weight: values.weight ?? 1, date: new Date().toISOString() });
      await screen.refetch();
      toast.add({ type: "success", title: "Nota lançada!" });
      return true;
    } catch (error) {
      toast.add({ type: "error", title: "Não foi possível salvar", description: failure(error, "A nota não foi lançada.") });
      return false;
    }
  }
  const integration = { isSaving: savingTask || savingEvaluation, createTask, createEvaluation, createDiscipline: async () => false };

  const details = [discipline.professor ?? "Professor não informado", discipline.classroom ? `Sala ${discipline.classroom}` : "Sala não informada", `${discipline.workloadHours} h`, semester].filter(Boolean).join(" · ");

  return (
    <Dashboard.Arquivos.VisaoGeral.Root>
      <div className="flex min-h-0 w-full flex-col gap-4">
        <Dashboard.Header
          headerTitle={discipline.name}
          message={details}
          Actions={
            <>
              <BackLink />
              <Menu>
                <MenuTrigger render={<Button size="lg" className="h-12" />}><IconPlus /> Adicionar</MenuTrigger>
                <MenuContent>
                  <MenuItem onClick={() => setAdding("evaluation")}><IconNotes stroke={1.6} /> Nota</MenuItem>
                  <MenuItem onClick={() => setAdding("task")}><IconListCheckFilled /> Tarefa</MenuItem>
                  <MenuItem onClick={() => setAdding("material")}><IconFilesFilled /> Material</MenuItem>
                  <MenuItem onClick={() => screen.openAbsence(discipline)}><IconCalendarPlus stroke={1.6} /> Falta</MenuItem>
                </MenuContent>
              </Menu>
            </>
          }
        />

        <div className="flex min-w-0 flex-col gap-5">
          <Dashboard.Card aria-label="Resumo da disciplina">
            {/* No celular o subtítulo do cabeçalho some; os dados da disciplina continuam aqui. */}
            <p className="text-sm text-muted-foreground md:hidden">{details}</p>
            {discipline.status ? (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 @lg/card:flex-row @lg/card:items-center @lg/card:justify-between">
                  <SituationLine status={discipline.status} className="text-base" />
                  <RuleButton onClick={() => setRuleOpen(true)} />
                </div>
                <dl className="grid grid-cols-1 gap-3 @lg/card:grid-cols-3">
                  <SituationPair status={discipline.status} />
                  <Well label="Próxima avaliação">
                    {next ? (
                      <>
                        <p className="truncate text-2xl font-bold tracking-tight">{day(next.date)}</p>
                        <p className="truncate text-xs text-muted-foreground">{next.title}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-2xl font-bold tracking-tight text-muted-foreground">Nenhuma</p>
                        <p className="text-xs text-muted-foreground">Sem avaliação marcada sem nota</p>
                      </>
                    )}
                  </Well>
                </dl>
                <HowWeGotHere status={discipline.status} evaluations={evaluations} />
              </div>
            ) : (
            <dl className="grid grid-cols-1 gap-3 @lg/card:grid-cols-3">
              <Well label="Nota atual">
                <p className={cn("text-2xl font-bold tracking-tight tabular-nums", average === null ? "text-muted-foreground" : average >= user.passingScore ? "text-affirmative" : "text-destructive")}>
                  {average === null ? "Sem notas" : grade(average)}
                </p>
                <p className="text-xs text-muted-foreground">Média para aprovação: {grade(user.passingScore)}</p>
              </Well>
              <Well label="Faltas">
                <p className={cn("text-2xl font-bold tracking-tight tabular-nums", risk.status === "critical" ? "text-destructive" : risk.status === "attention" ? "text-[#9A5300]" : "text-foreground")}>
                  {discipline.absences} <span className="text-sm font-medium text-muted-foreground">de {limit}</span>
                </p>
                <p className="text-xs text-muted-foreground">Limite de {user.maxAbsencePct}% da carga horária</p>
              </Well>
              <Well label="Próxima avaliação">
                {next ? (
                  <>
                    <p className="truncate text-2xl font-bold tracking-tight">{day(next.date)}</p>
                    <p className="truncate text-xs text-muted-foreground">{next.title}</p>
                  </>
                ) : (
                  <>
                    <p className="text-2xl font-bold tracking-tight text-muted-foreground">Nenhuma</p>
                    <p className="text-xs text-muted-foreground">Sem avaliação marcada sem nota</p>
                  </>
                )}
              </Well>
            </dl>
            )}
          </Dashboard.Card>

          <Dashboard.Card aria-labelledby="discipline-evolution">
            <Dashboard.Card.Header>
              <Dashboard.Card.Title id="discipline-evolution">Evolução das notas</Dashboard.Card.Title>
              <Dashboard.Card.Description>Cada ponto é uma avaliação com nota, em ordem de data.</Dashboard.Card.Description>
            </Dashboard.Card.Header>
            <GradesChart evaluations={evaluations.filter((item) => item.kind !== "FINAL")} passingScore={discipline.status?.rule.passingScore ?? user.passingScore} />
          </Dashboard.Card>

          <Tabs.Root value={tab} onValueChange={(value) => router.replace(`?aba=${value}`, { scroll: false })} className="flex min-w-0 flex-col gap-4">
            <Tabs.List aria-label="Seções da disciplina" className="scrollbar-none flex min-h-12 max-w-full items-center gap-1 self-start overflow-x-auto rounded-full bg-foreground/[0.06] p-1">
              {TABS.map((item) => (
                <Tabs.Tab
                  key={item.id}
                  value={item.id}
                  className="h-10 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[active]:bg-card data-[active]:font-semibold data-[active]:text-foreground data-[active]:shadow-[0_1px_2px_rgb(20_40_100/0.08),0_4px_12px_-6px_rgb(20_40_100/0.18)] max-md:h-11"
                >
                  {item.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>

            <Tabs.Panel value="avaliacoes"><Dashboard.Card aria-label="Avaliações"><EvaluationsTab evaluations={evaluations} passingScore={user.passingScore} onAdd={() => setAdding("evaluation")} disciplineId={discipline.id} today={today} /></Dashboard.Card></Tabs.Panel>
            <Tabs.Panel value="tarefas"><Dashboard.Card aria-label="Tarefas"><TasksTab tasks={tasks} today={today} onAdd={() => setAdding("task")} /></Dashboard.Card></Tabs.Panel>
            <Tabs.Panel value="materiais"><MaterialsTab discipline={discipline} /></Tabs.Panel>
            <Tabs.Panel value="horarios"><Dashboard.Card aria-label="Horários e presença"><ScheduleTab discipline={discipline} absences={discipline.absences} limit={limit} onRegister={() => screen.openAbsence(discipline)} /></Dashboard.Card></Tabs.Panel>
            <Tabs.Panel value="compartilhamento"><Dashboard.Card aria-label="Compartilhamento"><SharingTab discipline={discipline} /></Dashboard.Card></Tabs.Panel>
          </Tabs.Root>
        </div>

        <RecordIntegrationContext.Provider value={integration}>
          <NewRecord.SingleFormDialog
            hideTrigger
            type={adding ?? "task"}
            open={adding !== null}
            onOpenChange={(open) => !open && setAdding(null)}
            disciplines={option}
            title={ADDING[adding ?? "task"].title}
            description={ADDING[adding ?? "task"].description}
          />
        </RecordIntegrationContext.Provider>
        <RuleDialog discipline={discipline} defaults={{ passingScore: user.passingScore, maxAbsencePct: user.maxAbsencePct }} open={ruleOpen} onOpenChange={setRuleOpen} onSaved={() => void screen.refetch()} />
        {screen.selectedDiscipline && (
          <DisciplineAbsenceCalendar discipline={screen.selectedDiscipline} open={screen.absenceOpen} onOpenChange={screen.setAbsenceOpen} onRegister={screen.performAttendance} saving={screen.pendingKeys.size > 0} />
        )}
      </div>
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
