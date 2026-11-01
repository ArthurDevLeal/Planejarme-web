"use client";

import { useState, useMemo, useCallback } from "react";
import useSWR, { useSWRConfig } from "swr";
import { useUserDashboard } from "@/hooks/use-user";
import { materialsApi, tasksApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { invalidateResource } from "@/api/invalidate";
import { toast } from "@/components/ui/toast";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Material } from "@/schemas/dashboard/material-schema";
import { filterMaterials } from "@/lib/arquivos-helpers";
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
  const materialsKey = userId ? routes.materials.byUser(userId, activeSemesterId) : null;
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
    async (file: File, options?: { title?: string; disciplineId?: string | null }) => {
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
        if (options?.disciplineId) formData.append("disciplineId", options.disciplineId);

        await materialsApi.upload(formData);
        await invalidateResource("materials", mutate);
        await mutateMaterials();

        toast.add({
          title: "Upload concluído!",
          description: options?.disciplineId
            ? "Arquivo salvo na disciplina selecionada."
            : "Arquivo salvo na Caixa de entrada para classificação posterior.",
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

  // Download com signed URL temporária
  const downloadMaterial = useCallback(async (material: Material) => {
    try {
      let targetUrl: string | null = null;
      if (material.storagePath) {
        const response = await materialsApi.downloadUrl(material.id);
        if (response.downloadUrl) {
          targetUrl = response.downloadUrl;
        }
      } else if (material.url) {
        targetUrl = material.url;
      }
      if (targetUrl) {
        const trimmed = targetUrl.trim();
        const formattedUrl =
          /^https?:\/\//i.test(trimmed) || trimmed.startsWith("/") || trimmed.startsWith("blob:")
            ? trimmed
            : `https://${trimmed}`;
        const a = document.createElement("a");
        a.href = formattedUrl;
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
        await materialsApi.update(materialId, { disciplineId });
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
        if (targetModule === "material") {
          await materialsApi.update(
            material.id,
            buildMaterialPayloadFromMaterial(disciplineId),
          );
          await invalidateResource("materials", mutate);
          await mutateMaterials();
          toast.add({
            title: "Material classificado!",
            description: "O material foi vinculado à disciplina com sucesso.",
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

  return {
    userId,
    activeSemesterId,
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
    downloadMaterial,
    deleteMaterial,
    classifyMaterial,
    classifyInboxItem,
    discardInboxItem,
    refetch: mutateMaterials,
  };
}

export type ArquivosPageHook = ReturnType<typeof useArquivosPage>;
