"use client";

import { useEffect, useState } from "react";
import { materialsApi } from "@/api/resources";
import { normalizeMaterialUrl } from "@/lib/arquivos-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";

/** Arquivo enviado usa URL assinada (vale 1 hora); material por link usa o próprio link. */
export async function resolveMaterialUrl(material: Material): Promise<string | null> {
  if (material.storagePath) return (await materialsApi.downloadUrl(material.id)).downloadUrl;
  return normalizeMaterialUrl(material.url);
}

export function useMaterialUrl(material: Material, resolve: (material: Material) => Promise<string | null> = resolveMaterialUrl) {
  const [state, setState] = useState<{ url: string | null; failed: boolean }>({ url: null, failed: false });

  useEffect(() => {
    let active = true;
    resolve(material)
      .then((url) => active && setState({ url, failed: !url }))
      .catch(() => active && setState({ url: null, failed: true }));
    return () => {
      active = false;
    };
  }, [material, resolve]);

  return state;
}
