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

