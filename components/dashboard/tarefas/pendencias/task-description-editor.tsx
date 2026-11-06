"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useMaterialImage, useTaskAttachments } from "@/hooks/use-task-attachments";
import type { TaskDescription } from "@/schemas/dashboard/task-schema";
import { ApiException } from "@/types/api";
import { mergeAttributes, Node, type JSONContent } from "@tiptap/core";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  type NodeViewProps,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  IconBold,
  IconH2,
  IconItalic,
  IconList,
  IconListCheck,
  IconListNumbers,
  IconPhoto,
} from "@tabler/icons-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MAX_ATTACHMENT_BYTES, UploadPreview } from "./task-attachments";

const SAVE_DELAY_MS = 800;
const IMAGE_TYPES = ["image/png", "image/jpeg"];

function TaskImageView({ node }: NodeViewProps) {
  const materialId: string | null = node.attrs.materialId;
  const { data, error } = useMaterialImage(materialId);

  return (
    <NodeViewWrapper className="my-3" contentEditable={false} data-drag-handle>
      {data ? (
        // eslint-disable-next-line @next/next/no-img-element -- URL assinada de outro host e com validade curta.
        <img src={data.downloadUrl} alt={node.attrs.alt} className="w-full rounded-2xl" />
      ) : error ? (
        <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Esta imagem não está mais disponível.</p>
      ) : (
        <Skeleton className="h-48" />
      )}
    </NodeViewWrapper>
  );
}

const TaskImage = Node.create({
  name: "taskImage",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return { materialId: { default: null }, alt: { default: "" } };
  },
  parseHTML() {
    return [{ tag: "task-image" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["task-image", mergeAttributes(HTMLAttributes)];
  },
  addNodeView() {
    return ReactNodeViewRenderer(TaskImageView);
  },
});

function ToolbarButton({
  label,
  active = false,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "ghost"}
      size="icon-sm"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

interface TaskDescriptionEditorProps {
  taskId: string;
  initialContent: TaskDescription | null;
  onSave: (description: TaskDescription | null) => Promise<void>;
}

export function TaskDescriptionEditor({ taskId, initialContent, onSave }: TaskDescriptionEditorProps) {
  const { uploadFile } = useTaskAttachments(taskId);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [uploads, setUploads] = useState<{ url: string; name: string }[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const unsaved = useRef<TaskDescription | null | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const description = unsaved.current;
    if (description === undefined) return;
    unsaved.current = undefined;
    try {
      await onSave(description);
      if (unsaved.current === undefined) setSaveState("saved");
    } catch {
      // Mantém o texto na fila: um erro de rede não pode apagar o que foi escrito.
      if (unsaved.current === undefined) unsaved.current = description;
      setSaveState("error");
    }
  }, [onSave]);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    content: (initialContent as JSONContent | null) ?? undefined,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: "Escreva aqui: enunciado, ideias, passos, o que for preciso..." }),
      TaskImage,
    ],
    editorProps: {
      attributes: { class: "task-editor", "aria-label": "Descrição da tarefa" },
      handlePaste: (_view, event) => attachImages(event.clipboardData?.files),
      handleDrop: (_view, event) => attachImages((event as DragEvent).dataTransfer?.files),
    },
    onBlur: () => void flush(),
    onUpdate: ({ editor: current }) => {
      unsaved.current = current.isEmpty ? null : (current.getJSON() as TaskDescription);
      setSaveState("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
  });

  // Fechar o drawer não pode perder o que ainda estava na espera do autosave.
  useEffect(() => () => void flush(), [flush]);

  function attachImages(files: FileList | null | undefined) {
    const images = Array.from(files ?? []).filter((file) => IMAGE_TYPES.includes(file.type));
    if (images.length === 0) return false;
    void insertImages(images);
    return true;
  }

  async function insertImages(files: File[]) {
    for (const file of files) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        toast.add({ type: "error", title: "Imagem maior que 10 MB", description: file.name });
        continue;
      }
      const url = URL.createObjectURL(file);
      setUploads((current) => [...current, { url, name: file.name }]);
      try {
        const material = await uploadFile(file);
        if (material) {
          editor?.chain().focus().insertContent({ type: "taskImage", attrs: { materialId: material.id, alt: file.name } }).run();
        }
      } catch (err) {
        toast.add({
          type: "error",
          title: "Não foi possível enviar a imagem",
          description: err instanceof ApiException ? err.message : "Tente novamente.",
        });
      } finally {
        setUploads((current) => current.filter((item) => item.url !== url));
        URL.revokeObjectURL(url);
      }
    }
  }

  if (!editor) return <Skeleton className="h-40" />;
  const chain = () => editor.chain().focus();

  return (
    <div className="rounded-2xl bg-muted/60 focus-within:ring-2 focus-within:ring-ring/40">
      <div role="toolbar" aria-label="Formatação" className="flex flex-wrap items-center gap-0.5 p-1.5">
        <ToolbarButton label="Título" active={editor.isActive("heading", { level: 2 })} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
          <IconH2 aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Negrito" active={editor.isActive("bold")} onClick={() => chain().toggleBold().run()}>
          <IconBold aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Itálico" active={editor.isActive("italic")} onClick={() => chain().toggleItalic().run()}>
          <IconItalic aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Lista" active={editor.isActive("bulletList")} onClick={() => chain().toggleBulletList().run()}>
          <IconList aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Lista numerada" active={editor.isActive("orderedList")} onClick={() => chain().toggleOrderedList().run()}>
          <IconListNumbers aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Checklist" active={editor.isActive("taskList")} onClick={() => chain().toggleTaskList().run()}>
          <IconListCheck aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="Inserir imagem" onClick={() => fileInput.current?.click()}>
          <IconPhoto aria-hidden="true" />
        </ToolbarButton>
        <input
          ref={fileInput}
          type="file"
          accept=".png,.jpg,.jpeg"
          multiple
          className="hidden"
          onChange={(event) => {
            attachImages(event.target.files);
            event.target.value = "";
          }}
        />
        <span role="status" className="ml-auto pr-2 text-xs text-muted-foreground">
          {saveState === "saving" && "Salvando..."}
          {saveState === "saved" && "Salvo"}
          {saveState === "error" && (
            <button type="button" onClick={() => void flush()} className="font-medium text-destructive underline underline-offset-2">
              Não salvou. Tentar de novo
            </button>
          )}
        </span>
      </div>
      <EditorContent editor={editor} />
      {uploads.length > 0 && (
        <div className="flex flex-col gap-2 p-3 pt-0">
          {uploads.map((upload) => (
            <UploadPreview key={upload.url} url={upload.url} name={upload.name} />
          ))}
        </div>
      )}
    </div>
  );
}
