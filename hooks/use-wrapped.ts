"use client";
import { semestersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery } from "@/hooks/use-api";

export function useWrapped(semesterId?: string) {
  const { data, ...state } = useApiQuery(semesterId ? routes.semesters.wrapped(semesterId) : null, semestersApi.wrapped, {
    revalidateOnFocus: false,
  });
  return { wrapped: data, ...state };
}
