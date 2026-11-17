"use client";
import { reviewsApi, usersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery } from "@/hooks/use-api";
import type { ReviewSession } from "@/schemas/dashboard/review-schema";

/** `enabled=false` (plano Free) não faz nenhum pedido. */
export function useTodayReviews(enabled: boolean) {
  const key = enabled ? routes.reviews.list(1) : null;
  const { data, refetch, ...state } = useApiQuery(key, reviewsApi.list);

  /** Atualiza a lista na hora e volta ao estado anterior se o servidor recusar. */
  async function setDone(session: ReviewSession, done: boolean) {
    const sessions = (data?.sessions ?? []).map((item) =>
      item.evaluationId === session.evaluationId && item.day === session.day ? { ...item, done } : item,
    );
    await refetch(
      async () => {
        await reviewsApi.setDone(session.evaluationId, session.day, done);
        return { sessions };
      },
      { optimisticData: { sessions }, rollbackOnError: true, revalidate: false, populateCache: true },
    );
  }

  return { sessions: data?.sessions, setDone, ...state };
}

export function useCalendarLink() {
  const { data, refetch, ...state } = useApiQuery(routes.users.calendar, usersApi.calendar);
  return { url: data?.url, setUrl: (url: string | null) => refetch({ url }, { revalidate: false }), ...state };
}
