import Link from "next/link";
import type { AsyncCardProps } from "../card-state";
import { SubjectsSkeleton } from "../skeletons/overview";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconFilesFilled, IconUsers } from "@tabler/icons-react";
import type { RecordType } from "../new-record/config";
import { VerdictLine, type Verdict } from "./verdict";
import { TodayQuizOffer } from "../simulado/today-offer";

export interface SubjectItem {
  id: string;
  name: string;
  averages?: number[];
  average?: number | null;
  absences?: number;
}

interface SubjectsCardProps extends AsyncCardProps {
  subjects: SubjectItem[];
  verdict: Verdict;
  onRecord: (record: RecordType) => void;
}

export function SubjectsCard({ subjects, verdict, onRecord, ...state }: SubjectsCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="subjects"
      skeleton={<SubjectsSkeleton subjects={subjects} />}
    >
      <Dashboard.Card.Title>Resumo das disciplinas</Dashboard.Card.Title>
      <VerdictLine verdict={verdict} onRecord={onRecord} />
      <TodayQuizOffer />

      {subjects.length > 0 && <Dashboard.Card.Content className="grid grid-cols-1 gap-3 @lg/card:grid-cols-2">
        {subjects.map((s) => (
          <div key={s.id} className="flex min-w-0 flex-col gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold leading-snug">{s.name}</p>
              <div className="flex shrink-0 gap-1.5">
                <Button variant="secondary" size="icon-sm" className="text-primary" nativeButton={false} aria-label={`Ver faltas de ${s.name}`} render={<Link href={`/dashboard/faltas?disciplineId=${encodeURIComponent(s.id)}`} />}><IconUsers className="size-4" /></Button>
                <Button variant="secondary" size="icon-sm" className="text-primary" nativeButton={false} aria-label={`Ver materiais de ${s.name}`} render={<Link href={`/dashboard/arquivos?disciplina=${encodeURIComponent(s.id)}`} />}><IconFilesFilled className="size-4" /></Button>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">Média atual</dt>
                <dd>
                  <Link
                    href={`/dashboard/calculadora-media?disciplineId=${encodeURIComponent(s.id)}`}
                    aria-label={`Média atual de ${s.name}. Ver quanto precisa na calculadora`}
                    className="text-2xl font-bold tabular-nums tracking-tight text-primary underline-offset-4 hover:underline"
                  >
                    {s.average == null ? <span className="text-base">Sem notas</span> : <>{s.average.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}<span className="text-sm font-medium text-muted-foreground">/10</span></>}
                  </Link>
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">Faltas</dt>
                <dd className="text-2xl font-bold tabular-nums tracking-tight">
                  {s.absences ?? 0} <span className="text-sm font-medium text-muted-foreground">aulas</span>
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </Dashboard.Card.Content>}

      {subjects.length > 0 && <Dashboard.Card.Footer>
        <Link href="/dashboard/disciplinas">Clique para acessar o resumo de todas as disciplinas</Link>
      </Dashboard.Card.Footer>}
    </Dashboard.Card>
  );
}
