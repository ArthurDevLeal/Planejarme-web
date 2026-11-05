"use client";

import { useCallback, useEffect, useRef } from "react";
import { getFileKind, pickPreloadable } from "@/lib/arquivos-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";

const PARALLEL_DOWNLOADS = 3;

type Sign = (material: Material) => Promise<string | null>;

async function toBlobUrl(signedUrl: string) {
  const response = await fetch(signedUrl);
  if (!response.ok) throw new Error(String(response.status));
  return URL.createObjectURL(await response.blob());
}

/**
 * Baixa os arquivos assim que a lista aparece, para a prévia abrir sem espera.
 * Só a prévia usa a cópia local: baixar e abrir em nova aba continuam na URL assinada.
 */
export function useFilePreload(files: Material[], sign: Sign) {
  const downloads = useRef(new Map<string, Promise<string | null>>());

  const download = useCallback(
    (file: Material) => {
      const running = downloads.current.get(file.id);
      if (running) return running;
      const started = sign(file)
        .then((url) => (url ? toBlobUrl(url) : null))
        .catch(() => null);
      downloads.current.set(file.id, started);
      return started;
    },
    [sign],
  );

  useEffect(() => {
    const cache = downloads.current;
    return () => {
      for (const download of cache.values()) void download.then((url) => url && URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  const fileIds = files.map((file) => file.id).join();

  useEffect(() => {
    // Quem ativou a economia de dados no celular só baixa o que abrir.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    const queue = pickPreloadable(files);
    // Os visualizadores também pesam: carregar antes evita outra espera no clique.
    if (queue.some((file) => getFileKind(file) === "pdf")) void import("@/components/dashboard/arquivos/preview/pdf-view");
    if (queue.some((file) => getFileKind(file) === "word")) void import("mammoth");
    if (queue.some((file) => getFileKind(file) === "sheet")) void import("read-excel-file/browser");

    let cancelled = false;
    const worker = async () => {
      while (!cancelled && queue.length > 0) await download(queue.shift()!);
    };
    for (let index = 0; index < PARALLEL_DOWNLOADS; index++) void worker();
    return () => {
      cancelled = true;
    };
    // A lista muda de referência a cada render; o que importa são os arquivos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileIds, download]);

  /** Cópia local quando já baixou; se o download falhar, a prévia usa a URL assinada. */
  return useCallback(async (file: Material) => (await download(file)) ?? sign(file), [download, sign]);
}
