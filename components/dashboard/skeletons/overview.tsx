import {
  SkeletonAction,
  SkeletonFooter,
  SkeletonHeader,
  SkeletonIcon,
  SkeletonText,
} from "../skeleton-parts";
import type { ClassItem } from "../visao-hoje/schedule-card";
import type { SubjectItem } from "../visao-hoje/subject-card";
import type { AssignmentGroup } from "../visao-hoje/assignments-card";
import type { InboxFile } from "../visao-hoje/inbox-card";

export function ScheduleSkeleton({ classes }: { classes: ClassItem[] }) {
  const rows = classes.length
    ? classes
    : Array.from({ length: 4 }, (_, i) => ({
        id: String(i),
        time: "08:00",
        subject: "Disciplina",
        detail: "Professor · Sala de aula",
      }));
  return (
    <>
      <SkeletonHeader
        title="Seu cronograma"
        description="Marque as aulas que você obteve a presença."
      />
      <div className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {rows.map((row) => (
          <div key={row.id} className="flex min-w-0 items-center gap-2">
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
      <SkeletonFooter>Clique para acessar calendário completo</SkeletonFooter>
    </>
  );
}
export function SubjectsSkeleton({ subjects }: { subjects: SubjectItem[] }) {
  const rows = subjects.length
    ? subjects
    : Array.from({ length: 4 }, (_, i) => ({
        id: String(i),
        name: "Disciplina",
        averages: [0, 0],
      }));
  return (
    <>
      <SkeletonText className="skeleton-heading text-lg font-semibold">
        Resumo das disciplinas
      </SkeletonText>
      <div className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {rows.map((row) => (
          <div key={row.id} className="flex min-w-0 gap-4">
            <div className="flex flex-col">
              <SkeletonText className="font-medium">{row.name}</SkeletonText>
              {row.averages.map((avg, i) => (
                <SkeletonText key={i}>
                  Média atual:{" "}
                  <span className="font-heading text-lg font-bold">
                    {avg}/10
                  </span>
                </SkeletonText>
              ))}
            </div>
            <div className="flex shrink-0 flex-col justify-between">
              <SkeletonAction size="icon-sm" />
              <SkeletonAction size="icon-sm" />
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
export function AssignmentsSkeleton({ groups }: { groups: AssignmentGroup[] }) {
  const rows = groups.length
    ? groups
    : Array.from({ length: 3 }, (_, i) => ({
        id: String(i),
        dueDate: "00/00/0000",
        items: Array.from({ length: 3 }, (_, j) => ({
          id: String(j),
          title: "Entrega da disciplina",
          detail: "Material · Disciplina",
        })),
      }));
  return (
    <>
      <SkeletonText className="skeleton-heading text-lg font-semibold">
        Entregas e avaliações
      </SkeletonText>
      <div className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {rows.map((group) => (
          <div key={group.id} className="flex min-w-0 flex-col gap-5">
            <SkeletonText className="text-sm font-semibold">
              Até {group.dueDate}
            </SkeletonText>
            <div className="flex flex-col gap-5">
              {group.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <SkeletonIcon />
                  <div>
                    <SkeletonText className="font-medium">
                      {item.title}
                    </SkeletonText>
                    <SkeletonText className="text-xs">
                      {item.detail}
                    </SkeletonText>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <SkeletonFooter>Clique para verificar todas as avaliações</SkeletonFooter>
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
