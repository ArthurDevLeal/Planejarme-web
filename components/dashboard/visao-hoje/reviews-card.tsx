"use client";
import { Card } from "@/components/dashboard/card";
import { QuizAction } from "@/components/dashboard/simulado/quiz-action";
import { SkeletonHeader, SkeletonText } from "@/components/dashboard/skeleton-parts";
import { openUpgrade } from "@/components/dashboard/upgrade/open-upgrade";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/toast";
import { useTodayReviews } from "@/hooks/use-reviews";
import { useBilling } from "@/hooks/use-user";
import { ACADEMIC_TIME_ZONE } from "@/lib/academic-date";
import type { ReviewSession } from "@/schemas/dashboard/review-schema";
import { ApiException, ErrorCode } from "@/types/api";

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: ACADEMIC_TIME_ZONE });

function Skeleton() {
  return (
    <>
      <SkeletonHeader title="Revisões de hoje" />
      <SkeletonText className="text-sm">Nada para revisar hoje.</SkeletonText>
    </>
  );
}

function Teaser() {
  return (
    <Card aria-labelledby="reviews-card-title">
      <Card.Title id="reviews-card-title">Revisões de hoje</Card.Title>
      <p className="text-sm text-muted-foreground">
        No Pro, o app distribui revisões 7, 3 e 1 dia antes de cada prova e mostra aqui o que revisar hoje.
      </p>
      <div>
        <Button variant="outline" className="h-11 px-4" onClick={() => openUpgrade("reviews")}>Conhecer o Pro</Button>
      </div>
    </Card>
  );
}

function ProReviews() {
  const { sessions, setDone, isLoading, error } = useTodayReviews(true);

  async function toggle(session: ReviewSession, done: boolean) {
    try {
      await setDone(session, done);
    } catch {
      toast.add({ type: "error", title: "Não foi possível salvar a revisão", description: "Tente novamente." });
    }
  }

  if (error instanceof ApiException && error.errorCode === ErrorCode.PLAN_LIMIT_REACHED) return <Teaser />;

  return (
    <Card
      aria-labelledby="reviews-card-title"
      isLoading={isLoading}
      error={error ? "Não foi possível carregar as revisões." : null}
      skeleton={<Skeleton />}
    >
      <Card.Title id="reviews-card-title">Revisões de hoje</Card.Title>
      {sessions?.length ? (
        <ul className="flex flex-col gap-3">
          {sessions.map((session) => {
            const title = `Revisar para ${session.evaluationTitle} (prova ${shortDate(session.evaluationDate)})`;
            return (
              <li key={`${session.evaluationId}-${session.day}`} className="flex min-w-0 flex-wrap items-center gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
                <Checkbox className="size-6" aria-label={`${title}, ${session.disciplineName}`} checked={session.done} onCheckedChange={(value) => void toggle(session, value)} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{session.disciplineName}</p>
                  <p className="text-xs text-muted-foreground">{title}</p>
                </div>
                <QuizAction label="Simulado" size="sm" disciplineId={session.disciplineId} evaluationId={session.evaluationId} evaluationTitle={session.evaluationTitle} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Nada para revisar hoje. As revisões aparecem 7, 3 e 1 dia antes de cada prova.</p>
      )}
    </Card>
  );
}

/** Pro: revisões do dia. Free: convite ao upgrade, sem chamar a API de revisões. */
export function ReviewsCard() {
  const { billing, isLoading } = useBilling();
  if (isLoading && !billing) return <Card aria-label="Revisões de hoje" isLoading skeleton={<Skeleton />} />;
  return billing?.plan === "PRO" ? <ProReviews /> : <Teaser />;
}
