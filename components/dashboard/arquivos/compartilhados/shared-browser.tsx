"use client";

import { useCallback, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { useFilePreload } from "@/hooks/use-file-preload";
import { toDownloadUrl, formatFileSize, formatMaterialDate } from "@/lib/arquivos-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";
import type { SharedContent } from "@/schemas/dashboard/share-schema";
import { IconChevronRight, IconDownload, IconFolderFilled, IconLoader2 } from "@tabler/icons-react";
import { FileIcon } from "../file-icon";
import { FilePreviewDialog } from "../preview/file-preview-dialog";

type SharedFile = SharedContent["files"][number];

const toMaterial = (file: SharedFile): Material => ({
  id: file.id,
  title: file.title,
  type: file.type,
  url: "",
  fileSizeMb: file.fileSizeMb,
  mimeType: file.mimeType,
  // Só indica que o arquivo foi enviado, para o botão Baixar: o caminho real nunca sai da API.
  storagePath: file.isUpload ? "compartilhado" : null,
  disciplineId: null,
  createdAt: file.createdAt,
});

interface SharedBrowserProps {
  /** Separa o cache do SWR entre links e convites. */
  cacheKey: string;
  load: (folderId?: string) => Promise<SharedContent>;
  sign: (fileId: string) => Promise<{ url: string }>;
  /** Mostra acima da lista, com o nome e quem compartilhou. */
  header: (content: SharedContent) => React.ReactNode;
  unavailable: React.ReactNode;
}

/** A mesma navegação serve para quem abre pelo link, sem conta, e para quem recebeu um convite. */
export function SharedBrowser({ cacheKey, load, sign, header, unavailable }: SharedBrowserProps) {
  const [folderId, setFolderId] = useState<string>();
  const [picked, setPicked] = useState<string | null>(null);
  const [closedSingle, setClosedSingle] = useState(false);
  const { data, error, isLoading } = useSWR([cacheKey, folderId ?? ""], () => load(folderId), { revalidateOnFocus: false, shouldRetryOnError: false, keepPreviousData: true });

  const files = (data?.files ?? []).map(toMaterial);
  const resolveUrl = useCallback(async (material: Material) => (await sign(material.id)).url, [sign]);
  const resolveViewUrl = useFilePreload(files, resolveUrl);

  // Link de um arquivo só: já abre o arquivo, sem uma lista de um item no caminho.
  const single = data?.kind === "material" && !closedSingle ? files[0]?.id : undefined;
  const preview = picked ?? single;

  async function download(material: Material) {
    const link = document.createElement("a");
    link.href = toDownloadUrl(await resolveUrl(material), material);
    link.rel = "noopener noreferrer";
    link.click();
  }

  if (error) return unavailable;
  if (!data) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        {isLoading && <IconLoader2 className="size-5 animate-spin" aria-hidden />} Abrindo...
      </p>
    );
  }

  const crumbs = [{ id: undefined as string | undefined, name: data.name }, ...data.path];
  const empty = data.folders.length === 0 && files.length === 0;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {header(data)}

      {data.path.length > 0 && (
        <nav aria-label="Local atual">
          <ol className="scrollbar-none flex items-center gap-1 overflow-x-auto text-sm whitespace-nowrap">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;
              return (
                <li key={crumb.id ?? "raiz"} className="flex shrink-0 items-center gap-1">
                  {index > 0 && <IconChevronRight className="size-4 text-muted-foreground" aria-hidden />}
                  {last ? (
                    <span aria-current="page" className="font-semibold">{crumb.name}</span>
                  ) : (
                    <button type="button" onClick={() => setFolderId(crumb.id)} className="rounded-lg px-1 py-0.5 text-muted-foreground hover:text-foreground">{crumb.name}</button>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {empty ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Esta pasta está vazia.</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {data.folders.map((folder) => (
            <li key={folder.id}>
              <button type="button" onClick={() => setFolderId(folder.id)} className="flex min-h-12 w-full min-w-0 items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-foreground/[0.03]">
                <IconFolderFilled className="size-6 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 truncate text-sm font-medium">{folder.name}</span>
              </button>
            </li>
          ))}
          {files.map((file) => (
            <li key={file.id} className="relative flex min-w-0 items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-foreground/[0.03]">
              <FileIcon material={file} className="size-6 shrink-0 text-muted-foreground" />
              <button type="button" onClick={() => setPicked(file.id)} aria-label={`Ver prévia de ${file.title}`} className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-2xl">
                <span className="block truncate text-sm font-medium" title={file.title}>{file.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{formatFileSize(file.fileSizeMb)}, {formatMaterialDate(file.createdAt)}</span>
              </button>
              <Button type="button" variant="ghost" size="icon-lg" className="relative z-10 size-11 text-muted-foreground md:size-9" onClick={() => void download(file)} aria-label={`Baixar ${file.title}`} title="Baixar">
                <IconDownload className="size-4.5" stroke={1.6} />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <FilePreviewDialog
        material={files.find((file) => file.id === preview) ?? null}
        list={files}
        resolveUrl={resolveUrl}
        resolveViewUrl={resolveViewUrl}
        onSelect={(material) => setPicked(material.id)}
        onClose={() => {
          setPicked(null);
          setClosedSingle(true);
        }}
      />
    </div>
  );
}
