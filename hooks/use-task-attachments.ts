"use client";
import { materialsApi } from "@/api/resources";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import { useApiQuery } from "@/hooks/use-api";
import useSWR, { useSWRConfig } from "swr";

const imageKey = (materialId: string) => ["material-image", materialId] as const;

export function useMaterialImage(materialId: string | null) {
  return useSWR(materialId ? imageKey(materialId) : null, () => materialsApi.downloadUrl(materialId!));
}

export function useTaskAttachments(taskId: string | null) {
  const key = taskId ? routes.materials.byTask(taskId) : null;
  const { data, refetch, ...state } = useApiQuery(key, materialsApi.byTask);
  const { mutate } = useSWRConfig();

  async function refresh() {
    await Promise.all([refetch(), invalidateResource("materials", mutate)]);
  }

  async function addLink(url: string) {
    if (!taskId) return;
    const { hostname, pathname } = new URL(url);
    const title = `${hostname}${pathname === "/" ? "" : pathname}`.slice(0, 200);
    await materialsApi.create({ title, type: "LINK", url, taskId });
    await refresh();
  }

  async function uploadFile(file: File) {
    if (!taskId) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("taskId", taskId);
    const material = await materialsApi.upload(formData);
    if (file.type.startsWith("image/")) {
      await mutate(imageKey(material.id), { downloadUrl: URL.createObjectURL(file) }, { revalidate: false });
    }
    await refresh();
    return material;
  }

  async function remove(id: string) {
    await materialsApi.remove(id);
    await refresh();
  }

  async function open(attachment: { id: string; url: string; storagePath?: string | null }) {
    if (!attachment.storagePath) {
      window.open(attachment.url, "_blank", "noopener,noreferrer");
      return;
    }
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    try {
      const { downloadUrl } = await materialsApi.downloadUrl(attachment.id);
      if (tab) tab.location.href = downloadUrl;
    } catch (error) {
      tab?.close();
      throw error;
    }
  }

  return { attachments: data ?? [], addLink, uploadFile, remove, open, ...state };
}
