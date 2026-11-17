"use client";
import { flashcardsApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery } from "@/hooks/use-api";

export function useAllDecks() {
  const { data, ...state } = useApiQuery(routes.flashcards.collection, flashcardsApi.list);
  return { decks: data?.decks, usage: data?.usage, ...state };
}

/** Só o uso do mês, para o diálogo de geração. */
export function useDecks(disciplineId: string | null | undefined) {
  const key = disciplineId?.trim() ? routes.flashcards.byDiscipline(disciplineId) : null;
  const { data, ...state } = useApiQuery(key, flashcardsApi.list);
  return { decks: data?.decks, usage: data?.usage, ...state };
}

export function useDeck(id: string | null | undefined) {
  const key = id?.trim() ? routes.flashcards.byId(id) : null;
  const { data, ...state } = useApiQuery(key, flashcardsApi.get, { revalidateOnFocus: false });
  return { deck: data, ...state };
}

/** Fila de estudo carregada uma vez; a sessão avança localmente. */
export function useStudyQueue(id: string | null | undefined) {
  const key = id?.trim() ? routes.flashcards.study(id) : null;
  const { data, ...state } = useApiQuery(key, flashcardsApi.study, { revalidateOnFocus: false, revalidateIfStale: false });
  return { study: data, ...state };
}
