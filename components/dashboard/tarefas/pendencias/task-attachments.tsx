"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useMaterialImage, useTaskAttachments } from "@/hooks/use-task-attachments";
import { ApiException } from "@/types/api";
import { IconFileText, IconLink, IconLoader2, IconPaperclip, IconTrash, IconUpload } from "@tabler/icons-react";

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const ACCEPT = ".pdf,.docx,.doc,.png,.jpg,.jpeg,.txt,.xlsx,.pptx";

function errorMessage(err: unknown, fallback: string) {
  return err instanceof ApiException ? err.message : fallback;
}

/** Imagem ainda subindo, mostrada do próprio arquivo enquanto a API responde. */
export function UploadPreview({ url, name }: { url: string; name: string }) {
  return (
    <div role="status" className="relative overflow-hidden rounded-2xl bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element -- blob local do arquivo escolhido. */}
      <img src={url} alt="" className="max-h-64 w-full object-cover opacity-60" />
      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-lg bg-popover px-2 py-1 text-xs font-medium">
        <IconLoader2 className="size-3.5 animate-spin" aria-hidden />
        Enviando {name}
      </span>
    </div>
  );
}

function AttachmentThumbnail({ materialId, alt }: { materialId: string; alt: string }) {
  const { data, error } = useMaterialImage(materialId);
  if (error) return <IconFileText className="m-2 size-4 shrink-0 text-muted-foreground" aria-hidden />;
  if (!data) return <Skeleton className="h-16 w-24 shrink-0" />;
  // eslint-disable-next-line @next/next/no-img-element -- URL assinada de outro host e com validade curta.
  return <img src={data.downloadUrl} alt={alt} className="h-16 w-24 shrink-0 rounded-xl object-cover" />;
}

/** RF13: arquivos e links da tarefa. Fica fora do formulário da tarefa: salva na hora, sem "Salvar alterações". */
export function TaskAttachments({ taskId }: { taskId: string }) {
  const { attachments, isLoading, addLink, uploadFile, remove, open } = useTaskAttachments(taskId);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"link" | "file" | string | null>(null);
  const [uploading, setUploading] = useState<{ url: string; name: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleAddLink(event: React.FormEvent) {
    event.preventDefault();
    // RN14: só links completos com http(s).
    if (!/^https?:\/\/\S+\.\S+/.test(link.trim())) {
      setLinkError("Cole um link completo, começando com http:// ou https://.");
      return;
    }
    setBusy("link");
    try {
      await addLink(link.trim());
      setLink("");
      setLinkError(null);
    } catch (err) {
      setLinkError(errorMessage(err, "Não foi possível salvar o link."));
    } finally {
      setBusy(null);
    }
  }

  async function handleFile(file: File | undefined) {
    if (fileInput.current) fileInput.current.value = "";
    if (!file) return;
    if (file.size > MAX_ATTACHMENT_BYTES) {
      toast.add({
        type: "error",
        title: "Arquivo maior que 10 MB",
        description: "Envie para o Google Drive ou similar e anexe o link.",
      });
      return;
    }
    const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
    setBusy("file");
    if (preview) setUploading({ url: preview, name: file.name });
    try {
      await uploadFile(file);
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível anexar", description: errorMessage(err, "Tente novamente.") });
    } finally {
      setBusy(null);
      setUploading(null);
      if (preview) URL.revokeObjectURL(preview);
    }
  }

  async function handleRemove(id: string, title: string) {
    setBusy(id);
    try {
      await remove(id);
      toast.add({ type: "success", title: "Anexo na lixeira", description: `"${title}" pode ser restaurado em até 30 dias.` });
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível remover", description: errorMessage(err, "Tente novamente.") });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="task-attachments-title" className="flex flex-col gap-3">
      <h3 id="task-attachments-title" className="flex items-center gap-2 text-sm font-semibold">
        <IconPaperclip className="size-4" aria-hidden /> Anexos
      </h3>

      {isLoading && attachments.length === 0 ? (
        <p role="status" className="text-xs text-muted-foreground">Carregando anexos...</p>
      ) : attachments.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nenhum anexo ainda. Adicione o enunciado, um PDF ou o link do Drive.</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {attachments.map((item) => {
            const Icon = item.storagePath ? IconFileText : IconLink;
            const isImage = Boolean(item.storagePath && item.mimeType?.startsWith("image/"));
            return (
              <li key={item.id} className={`flex items-center gap-2 rounded-2xl bg-muted/60 pr-1 ${isImage ? "py-1 pl-1" : "py-1 pl-3"}`}>
                {isImage ? (
                  <AttachmentThumbnail materialId={item.id} alt={item.title} />
                ) : (
                  <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <button
                  type="button"
                  onClick={() =>
                    void open(item).catch((err) =>
                      toast.add({ type: "error", title: "Não foi possível abrir", description: errorMessage(err, "Tente novamente.") }),
                    )
                  }
                  className="min-w-0 flex-1 truncate text-left text-sm text-foreground underline-offset-2 hover:underline"
                >
                  {item.title}
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={busy === item.id}
                  onClick={() => void handleRemove(item.id, item.title)}
                  aria-label={`Remover anexo ${item.title}`}
                >
                  <IconTrash aria-hidden />
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {uploading && <UploadPreview url={uploading.url} name={uploading.name} />}

      <form onSubmit={handleAddLink} className="flex flex-col gap-1.5" noValidate>
        <label htmlFor="task-attachment-link" className="sr-only">Link para anexar</label>
        <div className="flex flex-wrap gap-2">
          <Input
            id="task-attachment-link"
            type="url"
            inputMode="url"
            value={link}
            onChange={(event) => {
              setLink(event.target.value);
              setLinkError(null);
            }}
            placeholder="https://..."
            aria-invalid={Boolean(linkError)}
            aria-describedby={linkError ? "task-attachment-link-error" : undefined}
            className="h-10 min-w-0 flex-1 basis-48 rounded-2xl"
          />
          <Button type="submit" variant="outline" disabled={busy === "link" || link.trim() === ""}>
            {busy === "link" ? <IconLoader2 className="size-4 animate-spin" aria-hidden /> : <IconLink className="size-4" aria-hidden />}
            Anexar link
          </Button>
          <Button type="button" variant="outline" disabled={busy === "file"} onClick={() => fileInput.current?.click()}>
            {busy === "file" ? <IconLoader2 className="size-4 animate-spin" aria-hidden /> : <IconUpload className="size-4" aria-hidden />}
            Enviar arquivo
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
        </div>
        {linkError && (
          <p id="task-attachment-link-error" role="alert" className="text-xs text-destructive">{linkError}</p>
        )}
        <p className="text-xs text-muted-foreground">Arquivos até 10 MB: PDF, imagem, Word, Excel, PowerPoint ou TXT.</p>
      </form>
    </section>
  );
}
