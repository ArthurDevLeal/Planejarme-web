"use client";
import { trashApi } from "@/api/resources";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import { useApiQuery } from "@/hooks/use-api";
import type { TrashKind } from "@/schemas/dashboard/trash-schema";
import { useSWRConfig } from "swr";

/** RN16/UC13: itens excluídos nos últimos 30 dias. */
export function useTrash() {
  const { data, ...state } = useApiQuery(routes.trash.collection, trashApi.list);
  const { mutate } = useSWRConfig();

  async function restore(kind: TrashKind, id: string) {
    await trashApi.restore(kind, id);
    await invalidateResource("trash", mutate);
  }

  async function deleteForever(kind: TrashKind, id: string) {
    await trashApi.deleteForever(kind, id);
    await invalidateResource("trash", mutate);
  }

  return { trash: data, restore, deleteForever, ...state };
}
