import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SkeletonAction,
  SkeletonBadge,
  SkeletonIcon,
  SkeletonText,
} from "../skeleton-parts";
import { dadosIniciais as documents } from "../arquivos/table-data";
import { dadosIniciais as evaluations } from "../calculadora-media/table-data";

function TableSkeleton({
  headings,
  rows,
}: {
  headings: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-hidden rounded-md border">
      <div className="relative min-w-0 max-w-full w-full overflow-x-auto overscroll-x-contain">
        <table className="w-full caption-bottom text-sm">
          <thead>
            <tr className="border-b">
              {headings.map((label) => (
                <th
                  key={label}
                  className="h-12 px-3 text-start align-middle font-medium whitespace-nowrap"
                >
                  <SkeletonText>{label}</SkeletonText>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-b last:border-0">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="p-3 align-middle whitespace-nowrap"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DocumentsSkeleton() {
  return (
    <>
      <SkeletonText className="skeleton-heading text-lg font-semibold">
        Documentos e PDFs guardados
      </SkeletonText>
      <TableSkeleton
        headings={["Arquivo", "Disciplina", "Tamanho", "Enviado em", "Ações"]}
        rows={documents.map((document) => [
          <div key="name" className="flex items-center gap-2">
            <SkeletonIcon className="size-4" />
            <SkeletonText className="font-medium">{document.nome}</SkeletonText>
          </div>,
          <SkeletonText key="discipline">{document.disciplina}</SkeletonText>,
          <SkeletonText key="size">{document.tamanho}</SkeletonText>,
          <SkeletonText key="date">{document.enviadoEm}</SkeletonText>,
          <div key="actions" className="flex items-center justify-end gap-2">
            <SkeletonAction size="icon" compactWidth className="size-8" />
            <SkeletonAction size="icon" compactWidth className="size-8" />
          </div>,
        ])}
      />
    </>
  );
}

export function EvaluationsSkeleton() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SkeletonText className="skeleton-heading text-lg font-semibold">
          Histórico de alteração
        </SkeletonText>
        <SkeletonText className="text-xs">Pesos cadastrados: 100%</SkeletonText>
      </div>
      <div className="flex flex-col gap-4">
        <TableSkeleton
          headings={["Avaliação", "Peso", "Nota", "Status", "Ações"]}
          rows={evaluations.map((evaluation) => [
            <SkeletonText key="name" className="font-medium">
              {evaluation.nome}
            </SkeletonText>,
            <div key="weight" className="flex items-center gap-1">
              <Skeleton
                data-skeleton-control
                className="h-8 w-16 rounded-full"
              />
              <SkeletonText className="text-xs">
                % ({evaluation.peso.toFixed(1)})
              </SkeletonText>
            </div>,
            <Skeleton
              key="grade"
              data-skeleton-control
              className="h-8 w-16 rounded-full"
            />,
            <SkeletonBadge key="status">
              {evaluation.status === "confirmada"
                ? "Confirmada"
                : evaluation.status === "pendente"
                  ? "Pendente"
                  : "Simulada"}
            </SkeletonBadge>,
            <div key="action" className="flex justify-end">
              <SkeletonAction size="icon" compactWidth className="size-8" />
            </div>,
          ])}
        />
        <SkeletonAction size="default" icon className="w-fit">
          Adicionar prova na simulação
        </SkeletonAction>
      </div>
    </>
  );
}
