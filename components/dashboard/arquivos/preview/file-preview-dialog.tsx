"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useMaterialUrl } from "@/hooks/use-material-url";
import { formatFileSize, formatMaterialDate, getFileKind, toDownloadUrl } from "@/lib/arquivos-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";
import { IconChevronLeft, IconChevronRight, IconDownload, IconExternalLink, IconX } from "@tabler/icons-react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { FileIcon } from "../file-icon";
import { ImageView, PreviewLoading, SheetView, TextView, WordView } from "./viewers";

// pdf.js usa APIs do navegador e pesa, então só carrega ao abrir o primeiro PDF.
const PdfView = dynamic(() => import("./pdf-view"), { ssr: false, loading: () => <PreviewLoading /> });

function NoPreview({ material, url, reason }: { material: Material; url: string | null; reason: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <FileIcon material={material} className="size-12 text-muted-foreground" />
      <p className="max-w-sm text-sm text-muted-foreground">{reason}</p>
      {url && (
        <a href={toDownloadUrl(url, material)} className={buttonVariants({ className: "px-5" })}>
          <IconDownload className="size-4" aria-hidden /> Baixar arquivo
        </a>
      )}
    </div>
  );
}

function PreviewBody({ material, url, downloadUrl }: { material: Material; url: string; downloadUrl: string | null }) {
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  const kind = getFileKind(material);

  if (failed) return <NoPreview material={material} url={downloadUrl} reason="Não foi possível abrir a prévia deste arquivo. Você ainda pode baixá-lo." />;
  if (kind === "pdf") return <PdfView url={url} onFail={fail} />;
  if (kind === "image") return <ImageView url={url} title={material.title} onFail={fail} />;
  if (kind === "text") return <TextView url={url} onFail={fail} />;
  if (kind === "word") return <WordView url={url} title={material.title} onFail={fail} />;
  if (kind === "sheet") return <SheetView url={url} onFail={fail} />;

  const label = kind === "slides" ? "apresentações do PowerPoint" : kind === "word-legacy" ? "arquivos .doc antigos" : "este formato";
  return <NoPreview material={material} url={downloadUrl} reason={`Ainda não dá para mostrar a prévia de ${label}. Baixe para abrir no seu computador.`} />;
}

interface PreviewPanelProps {
  material: Material;
  resolveUrl?: (material: Material) => Promise<string | null>;
  resolveViewUrl?: (material: Material) => Promise<string | null>;
  position: { index: number; total: number };
  onStep: (direction: -1 | 1) => void;
}

function PreviewPanel({ material, resolveUrl, resolveViewUrl, position, onStep }: PreviewPanelProps) {
  const { url, failed } = useMaterialUrl(material, resolveUrl);
  const { url: viewUrl } = useMaterialUrl(material, resolveViewUrl ?? resolveUrl);
  const details = [material.discipline?.name, material.fileSizeMb ? formatFileSize(material.fileSizeMb) : null, formatMaterialDate(material.createdAt)].filter(Boolean).join(" · ");
  const action = buttonVariants({ variant: "ghost", size: "icon-lg", className: "size-11 text-muted-foreground md:size-10" });

  return (
    <>
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 md:px-5">
        <FileIcon material={material} className="size-6 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-[1_1_12rem]">
          <DialogTitle className="truncate text-base font-semibold" title={material.title}>{material.title}</DialogTitle>
          <DialogDescription className="truncate text-xs">{details}</DialogDescription>
        </div>

        <div className="ml-auto flex items-center">
          {position.total > 1 && (
            <>
              <Button type="button" variant="ghost" size="icon-lg" className="size-11 text-muted-foreground md:size-10" aria-label="Arquivo anterior" disabled={position.index === 0} onClick={() => onStep(-1)}>
                <IconChevronLeft className="size-5" stroke={1.6} />
              </Button>
              <span className="px-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums">{position.index + 1} de {position.total}</span>
              <Button type="button" variant="ghost" size="icon-lg" className="size-11 text-muted-foreground md:size-10" aria-label="Próximo arquivo" disabled={position.index === position.total - 1} onClick={() => onStep(1)}>
                <IconChevronRight className="size-5" stroke={1.6} />
              </Button>
            </>
          )}
          {url && (
            <>
              <a href={url} target="_blank" rel="noopener noreferrer" className={action} aria-label="Abrir em nova aba" title="Abrir em nova aba">
                <IconExternalLink className="size-5" stroke={1.6} />
              </a>
              <a href={toDownloadUrl(url, material)} className={action} aria-label="Baixar arquivo" title="Baixar">
                <IconDownload className="size-5" stroke={1.6} />
              </a>
            </>
          )}
          <DialogClose render={<Button type="button" variant="ghost" size="icon-lg" className="size-11 text-muted-foreground md:size-10" aria-label="Fechar prévia" />}>
            <IconX className="size-5" stroke={1.6} />
          </DialogClose>
        </div>
      </header>

      <div className="min-h-0 flex-1 bg-foreground/[0.04]">
        {failed ? (
          <NoPreview material={material} url={null} reason="Não foi possível abrir este arquivo agora. Tente de novo em instantes." />
        ) : viewUrl ? (
          // Não espera a URL assinada: ela só serve aos botões, que aparecem quando chegar.
          <PreviewBody material={material} url={viewUrl} downloadUrl={url} />
        ) : (
          <PreviewLoading />
        )}
      </div>
    </>
  );
}

interface FilePreviewDialogProps {
  material: Material | null;
  /** Lista que o usuário via ao abrir: as setas percorrem esses arquivos. */
  list: Material[];
  /** Quem recebeu um compartilhamento pede a URL por outra rota. */
  resolveUrl?: (material: Material) => Promise<string | null>;
  /** Endereço só para mostrar na tela, como a cópia já baixada. */
  resolveViewUrl?: (material: Material) => Promise<string | null>;
  onSelect: (material: Material) => void;
  onClose: () => void;
}

export function FilePreviewDialog({ material, list, resolveUrl, resolveViewUrl, onSelect, onClose }: FilePreviewDialogProps) {
  const index = material ? list.findIndex((item) => item.id === material.id) : -1;

  function step(direction: -1 | 1) {
    const next = list[index + direction];
    if (next) onSelect(next);
  }

  return (
    <Dialog open={material !== null} onOpenChange={(open) => !open && onClose()}>
      {material && (
        <DialogContent
          showCloseButton={false}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") step(-1);
            if (event.key === "ArrowRight") step(1);
          }}
          className="flex h-dvh max-h-dvh max-w-full flex-col gap-0 overflow-hidden rounded-none p-0 ring-0 sm:h-[calc(100dvh-3rem)] sm:max-h-[calc(100dvh-3rem)] sm:max-w-[min(64rem,calc(100%-3rem))] sm:rounded-[28px]"
        >
          <PreviewPanel key={material.id} material={material} resolveUrl={resolveUrl} resolveViewUrl={resolveViewUrl} position={{ index, total: list.length }} onStep={step} />
        </DialogContent>
      )}
    </Dialog>
  );
}
