import {
  SkeletonAction,
  SkeletonFooter,
  SkeletonHeader,
  SkeletonIcon,
  SkeletonText,
} from "../skeleton-parts";
import type { ClassItem } from "../visao-hoje/today-card";
import type { SubjectItem } from "../visao-hoje/subject-card";
import type { InboxFile } from "../visao-hoje/inbox-card";

export function ScheduleSkeleton({ classes }: { classes: ClassItem[] }) {
  const rows = classes.length
    ? classes
    : Array.from({ length: 2 }, (_, i) => ({
        id: String(i),
        time: "08:00",
        subject: "Disciplina",
        detail: "Até 09:40 • Sala de aula",
      }));
  return (
    <>
      <SkeletonHeader title="Aulas de hoje" />
      <SkeletonText className="text-xl font-bold">Dia livre</SkeletonText>
      <div className="grid h-[72px] grid-cols-7 gap-1 rounded-full bg-foreground/[0.06] p-1">
        {Array.from({ length: 7 }, (_, i) => <SkeletonText key={i} className="size-full rounded-full"> </SkeletonText>)}
      </div>
      <div className="grid grid-cols-1 gap-3 @lg/card:grid-cols-2">
        {rows.map((row) => (
          <div key={row.id} className="flex min-w-0 items-center gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
            <SkeletonText className="text-lg font-bold">
              {row.time}
            </SkeletonText>
            <div className="min-w-0 flex-1">
              <SkeletonText className="font-medium">{row.subject}</SkeletonText>
              <SkeletonText className="text-xs">{row.detail}</SkeletonText>
            </div>
            <SkeletonIcon />
          </div>
        ))}
      </div>
      <SkeletonFooter>Ver calendário</SkeletonFooter>
    </>
  );
}
export function TasksSkeleton() {
  return (
    <>
      <SkeletonHeader title="Tarefas" />
      <div className="flex flex-col gap-3">
        <SkeletonText className="text-xs">Atrasadas (0)</SkeletonText>
        <div className="flex flex-col gap-4">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex items-center gap-2">
              <SkeletonIcon />
              <div>
                <SkeletonText className="font-medium">Entrega da disciplina</SkeletonText>
                <SkeletonText className="text-xs">Disciplina · Venceu em 00/00</SkeletonText>
              </div>
            </div>
          ))}
        </div>
      </div>
      <SkeletonFooter>Ver todas as pendências</SkeletonFooter>
    </>
  );
}
export function SubjectsSkeleton({ subjects }: { subjects: SubjectItem[] }) {
  const rows = subjects.length
    ? subjects
    : Array.from({ length: 4 }, (_, i) => ({
        id: String(i),
        name: "Disciplina",
        average: null,
        absences: 0,
      }));
  return (
    <>
      <SkeletonText className="skeleton-heading text-lg font-semibold">
        Resumo das disciplinas
      </SkeletonText>
      <div className="grid grid-cols-1 gap-3 @lg/card:grid-cols-2">
        {rows.map((row) => (
          <div key={row.id} className="flex min-w-0 flex-col gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
            <div className="flex items-start justify-between gap-3">
              <SkeletonText className="font-semibold leading-snug">{row.name}</SkeletonText>
              <div className="flex shrink-0 gap-1.5">
                <SkeletonAction size="icon-sm" />
                <SkeletonAction size="icon-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><SkeletonText className="text-xs">Média atual</SkeletonText><SkeletonText className="text-2xl font-bold">0,0/10</SkeletonText></div>
              <div><SkeletonText className="text-xs">Faltas</SkeletonText><SkeletonText className="text-2xl font-bold">0 aulas</SkeletonText></div>
            </div>
          </div>
        ))}
      </div>
      <SkeletonFooter>
        Clique para acessar o resumo de todas as disciplinas
      </SkeletonFooter>
    </>
  );
}
export function TodayInboxSkeleton({ files }: { files: InboxFile[] }) {
  const rows = files.length
    ? files
    : Array.from({ length: 4 }, (_, i) => ({
        id: String(i),
        name: "Documento_da_disciplina.pdf",
      }));
  return (
    <>
      <SkeletonHeader
        title="Caixa de entrada"
        description={`Você possui ${rows.length} novos arquivos/links para classificar.`}
      />
      <div className="flex flex-col gap-2">
        {rows.map((file) => (
          <div key={file.id} className="flex items-center gap-1">
            <SkeletonIcon />
            <SkeletonText className="text-sm font-medium">
              {file.name}
            </SkeletonText>
          </div>
        ))}
      </div>
      <SkeletonFooter>Organizar caixa de entrada</SkeletonFooter>
    </>
  );
}
