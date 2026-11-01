import Link from "next/link";
import type { AsyncCardProps } from "../card-state";
import { SubjectsSkeleton } from "../skeletons/overview";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconFilesFilled, IconUsers } from "@tabler/icons-react";

export interface SubjectItem {
  id: string;
  name: string;
  averages?: number[];
  average?: number | null;
  absences?: number;
}

interface SubjectsCardProps extends AsyncCardProps {
  subjects: SubjectItem[];
}

export function SubjectsCard({ subjects, ...state }: SubjectsCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="subjects"
      skeleton={<SubjectsSkeleton subjects={subjects} />}
    >
      <Dashboard.Card.Title>Resumo das disciplinas</Dashboard.Card.Title>

      <Dashboard.Card.Content className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {subjects.map((s) => (
          <div key={s.id} className="flex gap-4 min-w-0">
            <div className="flex flex-col">
              <p className="font-medium">{s.name}</p>
              <p className="text-muted-foreground">
                Média atual:{" "}
                {/* RNF07: da Visão Hoje à nota necessária em um clique. */}
                <Link
                  href={`/dashboard/calculadora-media?disciplineId=${encodeURIComponent(s.id)}`}
                  aria-label={`Média atual de ${s.name}. Ver quanto precisa na calculadora`}
                  className="font-heading text-lg font-bold text-primary underline-offset-2 hover:underline"
                >
                  {s.average == null ? "Sem notas" : `${s.average.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/10`}
                </Link>
              </p>
              <p className="text-muted-foreground">Faltas: <span className="font-heading text-lg font-bold text-primary">{s.absences ?? 0}</span> aulas</p>
            </div>
            <div className="flex shrink-0 flex-col justify-between">
              <Button size="icon-sm" nativeButton={false} aria-label={`Ver faltas de ${s.name}`} render={<Link href={`/dashboard/faltas?disciplineId=${encodeURIComponent(s.id)}`} />}><IconUsers /></Button>
              <Button size="icon-sm" nativeButton={false} aria-label={`Ver materiais de ${s.name}`} render={<Link href={`/dashboard/arquivos/materiais?disciplineId=${encodeURIComponent(s.id)}`} />}><IconFilesFilled /></Button>
            </div>
          </div>
        ))}
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer>
        <Link href="/dashboard/disciplinas">Clique para acessar o resumo de todas as disciplinas</Link>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
