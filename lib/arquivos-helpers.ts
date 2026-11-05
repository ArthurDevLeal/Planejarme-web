export function formatFileSize(sizeMb: number | null | undefined): string {
  if (sizeMb === null || sizeMb === undefined || Number.isNaN(sizeMb)) {
    return "—";
  }
  if (sizeMb < 0.1) {
    const kb = Math.round(sizeMb * 1024);
    return `${kb} KB`;
  }
  return `${sizeMb.toFixed(1)} MB`;
}

export function formatDomain(url: string | null | undefined): string {
  if (!url) return "";
  try {
    const trimmed = url.trim();
    if (!trimmed) return "";
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    return parsed.hostname.replace(/^www\./i, "");
  } catch {
    return url?.trim() ?? "";
  }
}

export function formatMaterialDate(dateString: string): string {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

export type FileKind = "pdf" | "image" | "text" | "word" | "word-legacy" | "sheet" | "slides" | "other";

const KIND_BY_EXTENSION: Record<string, FileKind> = {
  pdf: "pdf",
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  txt: "text",
  csv: "text",
  md: "text",
  docx: "word",
  doc: "word-legacy",
  xlsx: "sheet",
  pptx: "slides",
  ppt: "slides",
};

/** O título pode ter sido renomeado sem extensão; `type` guarda a extensão do upload. */
export function getFileKind(material: { title: string; type?: string | null; mimeType?: string | null }): FileKind {
  const fromType = KIND_BY_EXTENSION[(material.type ?? "").toLowerCase()];
  if (fromType) return fromType;
  if (material.mimeType === "application/pdf") return "pdf";
  if (material.mimeType?.startsWith("image/")) return "image";
  if (material.mimeType === "text/plain") return "text";
  return KIND_BY_EXTENSION[material.title.split(".").pop()?.toLowerCase() ?? ""] ?? "other";
}

const PRELOAD_MAX_FILES = 12;
const PRELOAD_MAX_TOTAL_MB = 40;
const NO_PREVIEW: FileKind[] = ["slides", "word-legacy", "other"];

/** Arquivos que vale baixar antes do clique. O limite protege o plano de dados de quem abre uma pasta grande. */
export function pickPreloadable<T extends { title: string; type?: string | null; mimeType?: string | null; storagePath?: string | null; fileSizeMb?: number | null }>(files: T[]): T[] {
  const picked: T[] = [];
  let totalMb = 0;
  for (const file of files) {
    if (!file.storagePath || NO_PREVIEW.includes(getFileKind(file))) continue;
    if (picked.length === PRELOAD_MAX_FILES || totalMb + (file.fileSizeMb ?? 0) > PRELOAD_MAX_TOTAL_MB) break;
    totalMb += file.fileSizeMb ?? 0;
    picked.push(file);
  }
  return picked;
}

export function normalizeMaterialUrl(url: string | null | undefined): string | null {
  const trimmed = (url ?? "").trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("/") || trimmed.startsWith("blob:") ? trimmed : `https://${trimmed}`;
}

/** No Supabase, `download` na URL assinada troca "abrir no navegador" por "baixar" com esse nome. */
export function toDownloadUrl(url: string, material: { title: string; type: string; storagePath?: string | null }): string {
  if (!material.storagePath) return url;
  const name = /\.[a-z0-9]{1,5}$/i.test(material.title) ? material.title : `${material.title}.${material.type.toLowerCase()}`;
  return `${url}${url.includes("?") ? "&" : "?"}download=${encodeURIComponent(name)}`;
}

export function filterMaterials<
  T extends {
    title: string;
    type: string;
    url?: string;
    mimeType?: string | null;
    discipline?: { id?: string; name: string } | null;
    disciplineId?: string | null;
  },
>(
  materials: T[],
  query: string = "",
  filterTag: string = "Todos",
  disciplineFilter: string = "all",
  disciplines?: Array<{ id: string; name: string }>,
): T[] {
  const normalizedQuery = (query || "").trim().toLowerCase();
  const normalizedDiscipline = (disciplineFilter || "all").trim().toLowerCase();
  const normalizedTag = (filterTag || "Todos").trim().toLowerCase();

  return materials.filter((material) => {
    const title = (material.title || "").toLowerCase();
    const materialType = (material.type || "").toUpperCase();

    // Resolve discipline from relation or from disciplines array lookup
    const resolvedDiscipline =
      material.discipline ??
      (material.disciplineId && disciplines
        ? disciplines.find((d) => d.id === material.disciplineId)
        : null);

    const discName = resolvedDiscipline?.name?.toLowerCase();
    const discId = (material.disciplineId || resolvedDiscipline?.id)?.toLowerCase();
    const url = (material.url || "").toLowerCase();
    const isGeneral = !discId && !discName;

    // 1. Text Query (filtro por nome do arquivo, disciplina, 'Geral' ou URL/domínio)
    if (normalizedQuery) {
      const matchTitle = title.includes(normalizedQuery);
      const matchDiscipline =
        Boolean(discName && discName.includes(normalizedQuery)) ||
        (isGeneral &&
          ("geral".includes(normalizedQuery) ||
            "sem matéria".includes(normalizedQuery) ||
            "sem materia".includes(normalizedQuery)));
      const matchUrl = Boolean(url && url.includes(normalizedQuery));
      if (!matchTitle && !matchDiscipline && !matchUrl) return false;
    }

    // 2. Dropdown / Seletor de disciplina
    if (
      normalizedDiscipline &&
      normalizedDiscipline !== "all" &&
      normalizedDiscipline !== "todas as matérias" &&
      normalizedDiscipline !== "todas as materias" &&
      normalizedDiscipline !== "todas"
    ) {
      if (
        normalizedDiscipline === "general" ||
        normalizedDiscipline === "geral" ||
        normalizedDiscipline === "sem matéria" ||
        normalizedDiscipline === "sem materia"
      ) {
        if (!isGeneral) return false;
      } else {
        const targetDisc = disciplines?.find(
          (d) =>
            d.id.toLowerCase() === normalizedDiscipline ||
            d.name.toLowerCase() === normalizedDiscipline,
        );
        const targetId = targetDisc?.id.toLowerCase() ?? normalizedDiscipline;
        const targetName = targetDisc?.name.toLowerCase() ?? normalizedDiscipline;

        const matchesDisc =
          discId === targetId ||
          discId === normalizedDiscipline ||
          discName === targetName ||
          discName === normalizedDiscipline;

        if (!matchesDisc) return false;
      }
    }

    // 3. Filtro por tag (tipo de arquivo ou tag de disciplina)
    if (
      normalizedTag &&
      normalizedTag !== "todos" &&
      normalizedTag !== "todas" &&
      normalizedTag !== "todas as matérias" &&
      normalizedTag !== "all"
    ) {
      if (normalizedTag === "pdfs" || normalizedTag === "pdf") {
        const isPdf =
          materialType === "PDF" ||
          title.endsWith(".pdf") ||
          material.mimeType === "application/pdf";
        if (!isPdf) return false;
      } else if (
        normalizedTag === "documentos" ||
        normalizedTag === "docs" ||
        normalizedTag === "doc" ||
        normalizedTag === "document"
      ) {
        const isDoc =
          ["DOCX", "DOC", "DOCUMENT", "TXT", "XLSX", "XLS", "PPTX", "PPT", "CSV", "RTF", "ODT"].includes(
            materialType,
          ) ||
          /\.(docx?|txt|xlsx?|pptx?|csv|rtf|odt)$/i.test(title);
        if (!isDoc) return false;
      } else if (normalizedTag === "imagens") {
        if (getFileKind(material) !== "image") return false;
      } else if (
        normalizedTag === "links" ||
        normalizedTag === "link"
      ) {
        const isLink =
          ["LINK", "SHORTCUT"].includes(materialType) ||
          Boolean(material.url?.startsWith("http"));
        if (!isLink) return false;
      } else if (
        normalizedTag === "geral" ||
        normalizedTag === "general" ||
        normalizedTag === "sem matéria" ||
        normalizedTag === "sem materia"
      ) {
        if (!isGeneral) return false;
      } else {
        // Se for uma tag com o nome ou ID de uma matéria
        const targetDisc = disciplines?.find(
          (d) =>
            d.id.toLowerCase() === normalizedTag ||
            d.name.toLowerCase() === normalizedTag,
        );
        const targetId = targetDisc?.id.toLowerCase() ?? normalizedTag;
        const targetName = targetDisc?.name.toLowerCase() ?? normalizedTag;

        const matchesTagDisc =
          discId === targetId ||
          discId === normalizedTag ||
          discName === targetName ||
          discName === normalizedTag;

        if (!matchesTagDisc) return false;
      }
    }

    return true;
  });
}

