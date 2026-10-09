import { Skeleton } from "@/components/ui/skeleton";
import {
  SkeletonAction,
  SkeletonHeader,
  SkeletonIcon,
  SkeletonProgress,
  SkeletonText,
} from "../skeleton-parts";
import type { DisciplineCardProps } from "../disciplinas/discipline-card";
import type { FaltasCardProps } from "../faltas/faltas-card";

export function DisciplineSkeleton({
  name,
  teacher,
  room,
  schedule,
  average,
  result,
  linksCount,
  completedItemsCount,
  attendanceProgress,
}: DisciplineCardProps) {
  return (
    <>
      <SkeletonHeader
        title={name}
        description={`${teacher} · Sala ${room} · ${schedule}`}
        action="icon-xs"
      />
      <div className="flex flex-col gap-2">
        <div>
          <SkeletonText className="font-medium">Média atual</SkeletonText>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SkeletonText className="text-xl font-bold">{average}</SkeletonText>
            <SkeletonText className="rounded-sm px-2 py-1 text-xs">
              {result}
            </SkeletonText>
          </div>
        </div>
        <SkeletonProgress value={`${attendanceProgress}%`} />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex w-full flex-col items-stretch gap-2 @sm/card:flex-row @sm/card:items-center">
          <SkeletonAction icon className="flex-1">
            Registrar falta
          </SkeletonAction>
          <SkeletonAction icon className="flex-1">
            Todas as informações
          </SkeletonAction>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1">
            <SkeletonAction size="icon-sm" />
            <SkeletonAction size="icon-sm" />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center">
              <SkeletonIcon className="size-4" />
              <SkeletonText className="text-sm">{linksCount}</SkeletonText>
            </div>
            <div className="flex items-center">
              <SkeletonIcon className="size-4" />
              <SkeletonText className="text-xs">
                {completedItemsCount}
              </SkeletonText>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export function AbsenceSkeleton({
  name,
  teacher,
  room,
  schedule,
  totalHours,
  absences,
  absenceLimit,
  absenceProgress,
  registerAction,
}: FaltasCardProps) {
  return (
    <>
      <SkeletonHeader
        title={name}
        description={`${teacher} · Sala ${room} · ${schedule}`}
      />
      <div className="flex flex-col gap-2">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SkeletonText className="font-medium">
              Faltas acumuladas
            </SkeletonText>
            <SkeletonText className="text-xs">
              Limite: 25% de {totalHours}h
            </SkeletonText>
          </div>
          <SkeletonText className="text-xl font-bold">
            {absences}/{absenceLimit} aulas
          </SkeletonText>
        </div>
        <SkeletonProgress
          label="Faltas"
          value={`${absenceProgress}/${absenceLimit}`}
        />
      </div>
      <div className="flex w-full flex-col items-stretch gap-2 @sm/card:flex-row @sm/card:items-center">
        <SkeletonAction
          icon
          className={registerAction ? "h-12 flex-1" : "flex-1"}
        >
          Registrar falta
        </SkeletonAction>
        <SkeletonAction icon className="flex-1">
          Desfazer
        </SkeletonAction>
      </div>
    </>
  );
}
export function AttendanceSummarySkeleton({
  count,
  label,
  status,
}: {
  count: number;
  label: string;
  status: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <SkeletonIcon className="size-11 rounded-full" />
      <div className="flex flex-col">
        <SkeletonText className="font-heading text-lg font-medium">
          <span className="text-xl">{count}</span> {label}
        </SkeletonText>
        <SkeletonText className="text-xs">{status}</SkeletonText>
      </div>
    </div>
  );
}
export function GradeSummarySkeleton({
  title,
  score,
  description,
  highlight,
}: {
  title: string;
  score: string;
  description: string;
  highlight?: string;
}) {
  return (
    <>
      <div className="flex flex-col gap-2">
        <SkeletonText className="skeleton-heading text-lg font-semibold">
          {title}
        </SkeletonText>
        <SkeletonText className="text-xl font-bold">{score}</SkeletonText>
      </div>
      <SkeletonText className="text-xs">
        {description}{" "}
        {highlight && <span className="rounded px-2 py-1">{highlight}</span>}
      </SkeletonText>
    </>
  );
}
export function FinalGradeSkeleton() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SkeletonText className="skeleton-heading text-lg font-semibold">
          Histórico de alteração
        </SkeletonText>
        <SkeletonIcon />
      </div>
      <div>
        <SkeletonText className="text-sm leading-none font-medium">
          Buscador de matérias
        </SkeletonText>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-12 min-w-0 flex-1 rounded-full" />
            <SkeletonIcon className="size-12 rounded-full" />
          </div>
          <SkeletonText className="text-xs font-light">
            Média final = (Média semestral + Nota da final) / 2
          </SkeletonText>
        </div>
      </div>
    </>
  );
}
