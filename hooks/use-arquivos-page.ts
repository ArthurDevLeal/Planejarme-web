"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import useSWR, { useSWRConfig } from "swr";
import { useUserDashboard } from "@/hooks/use-user";
import { disciplinesApi, foldersApi, materialsApi, sharesApi, tasksApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { invalidateResource } from "@/api/invalidate";
import { toast } from "@/components/ui/toast";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Material } from "@/schemas/dashboard/material-schema";
import type { Folder } from "@/schemas/dashboard/folder-schema";
import { classifyPayload, type DrivePlace, type MoveOption } from "@/lib/drive-helpers";
import { filterMaterials, toDownloadUrl } from "@/lib/arquivos-helpers";
import { resolveMaterialUrl } from "@/hooks/use-material-url";
import {
  buildMaterialPayloadFromMaterial,
  buildShortcutPayloadFromMaterial,
  buildTaskPayloadFromMaterial,
  getPendingInboxMaterials,
} from "@/lib/inbox-helpers";

export interface ArquivosPageInitialData {
  initialData?: Dashboard;
  initialError?: string;
  initialDate?: string;
}

export function useArquivosPage({
  initialData,
  initialError,
}: ArquivosPageInitialData = {}) {
  const initialUserId = initialData?.user?.id ?? "me";
  const { dashboard, isLoading: isLoadingDashboard } = useUserDashboard(initialUserId, initialData);

  const activeSemesterId = useMemo(() => {
    const semesters = dashboard?.semesters ?? initialData?.semesters ?? [];
    return semesters.find((s) => s.isCurrent)?.id ?? semesters[0]?.id;
  }, [dashboard?.semesters, initialData?.semesters]);

  const disciplines = useMemo(() => {
    const list = dashboard?.disciplines ?? initialData?.disciplines ?? [];
    if (!activeSemesterId) return list;
    const filtered = list.filter((d) => {
      const semId = (d as { semesterId?: string | null }).semesterId;
      return !semId || semId === activeSemesterId;
    });
    return filtered.length > 0 ? filtered : list;
  }, [dashboard?.disciplines, initialData?.disciplines, activeSemesterId]);

  const userId = dashboard?.user?.id ?? initialData?.user?.id ?? "me";
  // O dashboard só traz o semestre atual; as pastas precisam dos anteriores também.
  const { data: everyDiscipline } = useSWR(routes.disciplines.byUser(userId), disciplinesApi.list, { revalidateOnFocus: false });
  const allDisciplines = useMemo(() => everyDiscipline ?? disciplines, [everyDiscipline, disciplines]);

  // Sem filtro de semestre: as pastas dos semestres anteriores continuam acessíveis.
  const materialsKey = userId ? routes.materials.byUser(userId) : null;
  const { mutate } = useSWRConfig();

  const {
    data: rawMaterials,
    isLoading: isLoadingMaterials,
    error: materialsError,
    mutate: mutateMaterials,
  } = useSWR<Material[]>(
    materialsKey,
    async () => {
      if (!materialsKey) return [];
      return materialsApi.list(materialsKey);
    },
    {
      revalidateOnFocus: false,
    },
  );

  const materials = useMemo(() => rawMaterials ?? [], [rawMaterials]);

  const { data: rawFolders } = useSWR<Folder[]>(routes.folders.collection, foldersApi.list, { revalidateOnFocus: false });
  const folders = useMemo(() => rawFolders ?? [], [rawFolders]);
  const { data: shares } = useSWR(routes.shares.collection, sharesApi.mine, { revalidateOnFocus: false });
  const sharedKeys = useMemo(
    () => new Set([...(shares?.links ?? []), ...(shares?.invites ?? [])].map(({ target }) => `${target.kind}:${target.id}`)),
    [shares],
  );

  const uploadPlace = useRef<DrivePlace>({ kind: "root" });
  const setUploadPlace = useCallback((place: DrivePlace) => {
    uploadPlace.current = place;
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("Todos");
  const [selectedDiscipline, setSelectedDiscipline] = useState("all");
  const [isUploading, setIsUploading] = useState(false);

  // Itens da Caixa de Entrada (documentos/arquivos avulsos sem disciplina vinculada)
  const inboxMaterials = useMemo(
    () => getPendingInboxMaterials(materials),
    [materials],
  );

  // Links Rápidos (materiais de tipo LINK ou SHORTCUT)
  const resourceLinks = useMemo(
    () =>
      materials.filter((m) => {
        const t = (m.type || "").toUpperCase();
        return t === "LINK" || t === "SHORTCUT";
      }),
    [materials],
  );

  // Documentos da tabela (materiais em geral, exceto links puros)
  const documentMaterials = useMemo(
    () =>
      materials.filter((m) => {
        const t = (m.type || "").toUpperCase();
        return t !== "LINK" && t !== "SHORTCUT";
      }),
    [materials],
  );

  // Filtragem em tempo real por busca, tag e seletor de disciplina
  const filteredDocuments = useMemo(
    () => filterMaterials(documentMaterials, searchQuery, selectedFilter, selectedDiscipline, disciplines),
    [documentMaterials, searchQuery, selectedFilter, selectedDiscipline, disciplines],
  );

  const filteredResourceLinks = useMemo(() => {
    const normalized = (selectedFilter || "").trim().toLowerCase();
    const isDocOnlyTag = [
      "pdfs",
      "pdf",
      "documentos",
      "docs",
      "doc",
      "document",
      "imagens",
    ].includes(normalized);
    if (isDocOnlyTag) {
      return [];
    }

    const tagForFilter =
      normalized === "links" || normalized === "link" ? "Todos" : selectedFilter;
    return filterMaterials(
      resourceLinks,
      searchQuery,
      tagForFilter,
      selectedDiscipline,
      disciplines,
    );
  }, [resourceLinks, searchQuery, selectedFilter, selectedDiscipline, disciplines]);

  // Upload direto via multipart para o Supabase Storage
  const uploadFile = useCallback(
    async (file: File, options?: { title?: string }) => {
      if (file.size > 10 * 1024 * 1024) {
        toast.add({
          title: "Arquivo muito grande",
          description: "O tamanho máximo permitido é de 10 MB.",
          type: "error",
        });
        return false;
      }

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        if (options?.title) formData.append("title", options.title);
        const place = uploadPlace.current;
        if (place.kind === "folder") formData.append("folderId", place.id);
        if (place.kind === "discipline") formData.append("disciplineId", place.id);

        await materialsApi.upload(formData);
        await invalidateResource("materials", mutate);
        await mutateMaterials();

        toast.add({
          title: "Upload concluído!",
          description: uploadPlace.current.kind === "root" || uploadPlace.current.kind === "previous"
            ? "Arquivo salvo na Caixa de entrada para classificação posterior."
            : "Arquivo salvo na pasta aberta.",
        });
        return true;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Não foi possível enviar o arquivo.";
        toast.add({
          title: "Erro no envio",
          description: message,
          type: "error",
        });
        return false;
      } finally {
        setIsUploading(false);
      }
    },
    [mutate, mutateMaterials],
  );

  // Abre em nova aba com signed URL temporária; `download` força baixar o arquivo.
  const openUrl = useCallback(async (material: Material, download: boolean) => {
    try {
      const targetUrl = await resolveMaterialUrl(material);
      if (targetUrl) {
        const a = document.createElement("a");
        a.href = download ? toDownloadUrl(targetUrl, material) : targetUrl;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
      toast.add({
        title: "Link indisponível",
        description: "Não há link para baixar este material.",
        type: "error",
      });
    } catch {
      toast.add({
        title: "Erro no download",
        description: "Não foi possível obter o link seguro de download.",
        type: "error",
      });
    }
  }, []);

  const openMaterial = useCallback((material: Material) => openUrl(material, false), [openUrl]);
  const downloadMaterial = useCallback((material: Material) => openUrl(material, true), [openUrl]);

  // Exclusão de material
  const deleteMaterial = useCallback(
    async (id: string) => {
      try {
        await materialsApi.remove(id);
        await invalidateResource("materials", mutate);
        await mutateMaterials();
        toast.add({
          title: "Material na lixeira",
          description: "Você pode restaurá-lo em até 30 dias.",
        });
        return true;
      } catch {
        toast.add({
          title: "Erro ao excluir",
          description: "Não foi possível remover o material. Tente novamente.",
          type: "error",
        });
        return false;
      }
    },
    [mutate, mutateMaterials],
  );

  // Vincular disciplina a material pendente
  const classifyMaterial = useCallback(
    async (materialId: string, disciplineId: string) => {
      try {
        await materialsApi.update(materialId, classifyPayload(disciplineId));
        await invalidateResource("materials", mutate);
        await mutateMaterials();
        toast.add({
          title: "Material classificado!",
          description: "O material foi vinculado à disciplina.",
        });
        return true;
      } catch {
        toast.add({
          title: "Erro ao classificar",
          description: "Não foi possível vincular o material à disciplina.",
          type: "error",
        });
        return false;
      }
    },
    [mutate, mutateMaterials],
  );

  const dashboardUserId = dashboard?.user?.id;
  const initialDataUserId = initialData?.user?.id;

  // Classificar item da caixa de entrada para Material, Atalho ou Tarefa
  const classifyInboxItem = useCallback(
    async (
      material: Material,
      disciplineId: string,
      targetModule: "material" | "shortcut" | "task",
    ) => {
      try {
        if (targetModule === "material" || disciplineId.startsWith("folder:")) {
          await materialsApi.update(
            material.id,
            classifyPayload(disciplineId),
          );
          await invalidateResource("materials", mutate);
          await mutateMaterials();
          toast.add({
            title: "Material classificado!",
            description: "O material foi guardado no lugar escolhido.",
          });
          return true;
        }

        if (targetModule === "shortcut") {
          await materialsApi.update(
            material.id,
            buildShortcutPayloadFromMaterial(disciplineId),
          );
          await invalidateResource("materials", mutate);
          await mutateMaterials();
          toast.add({
            title: "Atalho vinculado!",
            description: "O item foi movido para os atalhos da disciplina.",
          });
          return true;
        }

        if (targetModule === "task") {
          const targetDiscipline = disciplines.find((d) => d.id === disciplineId);
          const targetUserId =
            (userId && userId !== "me" ? userId : undefined) ??
            dashboardUserId ??
            initialDataUserId ??
            targetDiscipline?.userId ??
            "me";

          const taskPayload = buildTaskPayloadFromMaterial(
            material,
            disciplineId,
            targetUserId,
          );

          const createdTask = await tasksApi.create(taskPayload);
          try {
            await materialsApi.update(
              material.id,
              buildMaterialPayloadFromMaterial(disciplineId),
            );
          } catch (updateErr) {
            await tasksApi.remove(createdTask.id).catch(() => {});
            throw updateErr;
          }

          await invalidateResource("tasks", mutate);
          await invalidateResource("materials", mutate);
          await mutateMaterials();
          toast.add({
            title: "Tarefa criada!",
            description: "A pendência foi criada e vinculada à disciplina com sucesso.",
          });
          return true;
        }

        return false;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Não foi possível classificar o item.";
        toast.add({
          title: "Erro ao classificar",
          description: message,
          type: "error",
        });
        return false;
      }
    },
    [dashboardUserId, disciplines, initialDataUserId, mutate, mutateMaterials, userId],
  );

  // Descartar item avulso da caixa de entrada
  const discardInboxItem = useCallback(
    async (id: string) => {
      try {
        await materialsApi.remove(id);
        await invalidateResource("materials", mutate);
        await mutateMaterials();
        toast.add({
          title: "Item descartado",
          description: "Ele foi para a lixeira e pode ser restaurado em até 30 dias.",
        });
        return true;
      } catch {
        toast.add({
          title: "Erro ao descartar",
          description: "Não foi possível remover o material. Tente novamente.",
          type: "error",
        });
        return false;
      }
    },
    [mutate, mutateMaterials],
  );

  const refreshFolders = useCallback(() => invalidateResource("folders", mutate), [mutate]);

  const failure = useCallback((title: string, err: unknown) => {
    toast.add({ type: "error", title, description: err instanceof Error ? err.message : "Tente novamente." });
    return false;
  }, []);

  const createFolder = useCallback(
    async (name: string, place: DrivePlace) => {
      try {
        await foldersApi.create({
          name,
          parentId: place.kind === "folder" ? place.id : null,
          disciplineId: place.kind === "discipline" ? place.id : null,
        });
        await refreshFolders();
        return true;
      } catch (err) {
        return failure("Não foi possível criar a pasta", err);
      }
    },
    [failure, refreshFolders],
  );

  const renameFolder = useCallback(
    async (id: string, name: string) => {
      try {
        await foldersApi.rename(id, name);
        await refreshFolders();
        return true;
      } catch (err) {
        return failure("Não foi possível renomear", err);
      }
    },
    [failure, refreshFolders],
  );

  const moveItem = useCallback(
    async (item: { kind: "material"; material: Material } | { kind: "folder"; folder: Folder }, option: MoveOption) => {
      try {
        if (item.kind === "folder") {
          await foldersApi.move(item.folder.id, { parentId: option.folderId, disciplineId: option.disciplineId });
        } else {
          await materialsApi.update(item.material.id, { folderId: option.folderId, disciplineId: option.disciplineId });
        }
        await refreshFolders();
        toast.add({ title: "Item movido", description: `Agora está em ${option.label}.` });
        return true;
      } catch (err) {
        return failure("Não foi possível mover", err);
      }
    },
    [failure, refreshFolders],
  );

  const trashFolder = useCallback(
    async (id: string) => {
      try {
        await foldersApi.remove(id);
        await refreshFolders();
        toast.add({ title: "Pasta na lixeira", description: "Você pode restaurá-la em até 30 dias." });
        return true;
      } catch (err) {
        return failure("Não foi possível excluir", err);
      }
    },
    [failure, refreshFolders],
  );

  return {
    userId,
    activeSemesterId,
    allDisciplines,
    folders,
    shares,
    sharedKeys,
    setUploadPlace,
    createFolder,
    renameFolder,
    moveItem,
    trashFolder,
    disciplines,
    materials,
    documentMaterials,
    filteredDocuments,
    inboxMaterials,
    resourceLinks,
    filteredResourceLinks,
    searchQuery,
    setSearchQuery,
    selectedFilter,
    setSelectedFilter,
    selectedDiscipline,
    setSelectedDiscipline,
    isUploading,
    isLoading: isLoadingDashboard || isLoadingMaterials,
    error: initialError || materialsError,
    uploadFile,
    openMaterial,
    downloadMaterial,
    deleteMaterial,
    classifyMaterial,
    classifyInboxItem,
    discardInboxItem,
    refetch: mutateMaterials,
  };
}

export type ArquivosPageHook = ReturnType<typeof useArquivosPage>;
