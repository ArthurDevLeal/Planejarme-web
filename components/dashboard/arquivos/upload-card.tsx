"use client";

import { useRef, useState } from "react";
import { IconCloudUpload, IconLoader2 } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useArquivosContext } from "./visao-geral/context";

export function UploadCard() {
  const { uploadFile, isUploading } = useArquivosContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    for (let i = 0; i < files.length; i++) {
      await uploadFile(files[i]);
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  }

  function handleClick() {
    if (isUploading) return;
    inputRef.current?.click();
  }

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragEnter={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex min-w-0 w-full flex-col items-center justify-center gap-0.5 rounded-[28px] border-[1.5px] border-dashed p-5 text-center cursor-pointer transition-colors",
        isDragging
          ? "border-primary bg-accent"
          : "border-foreground/15 hover:border-primary/50 hover:bg-card",
        isUploading && "opacity-80 cursor-wait",
      )}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-label="Upload de arquivos"
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        accept=".pdf,.docx,.doc,.png,.jpg,.jpeg,.txt,.xlsx,.pptx"
        onChange={(e) => void handleFiles(e.target.files)}
        disabled={isUploading}
      />
      {isUploading ? (
        <div className="flex flex-col items-center gap-2">
          <IconLoader2 className="h-6 w-6 animate-spin text-primary" />
          <p className="text-sm font-medium text-foreground">
            Enviando arquivo...
          </p>
          <p className="text-xs text-muted-foreground">Aguarde a confirmação</p>
        </div>
      ) : (
        <>
          <IconCloudUpload className="text-muted-foreground size-6 mb-1" stroke={1.6} aria-hidden />
          <p className="text-sm font-semibold text-foreground">
            Arraste arquivos ou clique para enviar
          </p>
          <p className="text-xs text-muted-foreground">
            PDF, Word, Excel, PowerPoint, imagem ou TXT, até 10 MB
          </p>
        </>
      )}
    </div>
  );
}
