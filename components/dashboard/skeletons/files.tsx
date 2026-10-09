import { Skeleton } from "@/components/ui/skeleton";
import {
  SkeletonAction,
  SkeletonHeader,
  SkeletonIcon,
  SkeletonText,
} from "../skeleton-parts";

export function FileInboxSkeleton({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <SkeletonHeader title={title} description={description} />
      <div className="flex w-full min-w-0 max-w-120 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <SkeletonText className="text-sm font-medium">
            1. Vincular à disciplina
          </SkeletonText>
          <Skeleton
            data-skeleton-control
            className="h-12 w-full rounded-full"
          />
        </div>
        <div className="flex flex-col gap-1">
          <SkeletonText className="text-sm font-medium">
            2. Mover para o módulo
          </SkeletonText>
          <div className="flex flex-wrap gap-2">
            {["Material", "Atalho", "Tarefa"].map((label) => (
              <SkeletonAction key={label} size="sm">
                {label}
              </SkeletonAction>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <SkeletonAction size="default" icon className="h-10 flex-1">
            Salvar e vincular
          </SkeletonAction>
          <SkeletonAction size="default" icon className="h-10">
            Descartar
          </SkeletonAction>
        </div>
      </div>
    </>
  );
}

export function OverviewInboxSkeleton({
  files,
}: {
  files: { id: string; name: string; receivedAt: string }[];
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SkeletonText className="skeleton-heading text-lg font-semibold">
          Caixa de entrada
        </SkeletonText>
        <SkeletonText className="text-xs">
          ({files.length} itens pendentes)
        </SkeletonText>
      </div>
      <div className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {files.map((file) => (
          <div key={file.id} className="flex min-w-0 flex-col gap-2">
            <div className="flex items-center gap-2">
              <SkeletonIcon />
              <div className="flex flex-col">
                <SkeletonText className="font-medium">{file.name}</SkeletonText>
                <SkeletonText className="text-xs">
                  {file.receivedAt}
                </SkeletonText>
              </div>
            </div>
            <SkeletonAction size="sm" icon className="w-fit">
              Classificar/vincular
            </SkeletonAction>
          </div>
        ))}
      </div>
    </>
  );
}

export function ResourceSkeleton({
  title,
  subject,
}: {
  title: string;
  subject: string;
}) {
  return (
    <>
      <SkeletonHeader title={title} description={subject} />
      <SkeletonAction size="sm" icon className="w-full">
        Abrir link
      </SkeletonAction>
    </>
  );
}

export function ShortcutsSkeleton() {
  return (
    <>
      <SkeletonHeader
        title="Seus atalhos"
        description="Links importantes para acessar rapidamente durante o semestre."
      />
      <SkeletonText className="text-sm">
        Seus atalhos adicionados aparecerão aqui.
      </SkeletonText>
    </>
  );
}
