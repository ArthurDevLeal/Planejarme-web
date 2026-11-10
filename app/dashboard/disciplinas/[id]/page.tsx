import { Suspense } from "react";
import { DisciplineDetail } from "@/components/dashboard/disciplinas/detail";

export default async function DisciplinaDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // useSearchParams (aba aberta) precisa de Suspense.
  return (
    <Suspense>
      <DisciplineDetail id={id} />
    </Suspense>
  );
}
