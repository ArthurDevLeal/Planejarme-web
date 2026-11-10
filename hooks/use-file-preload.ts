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
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    const queue = pickPreloadable(files);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileIds, download]);

  return useCallback(async (file: Material) => (await download(file)) ?? sign(file), [download, sign]);
}
