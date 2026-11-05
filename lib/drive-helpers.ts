export type DrivePlace =
  | { kind: "root" }
  | { kind: "previous" }
  | { kind: "discipline"; id: string }
  | { kind: "folder"; id: string };

type DriveFolder = { id: string; name: string; parentId: string | null; disciplineId: string | null };
type DriveFile = { folderId?: string | null; disciplineId: string | null };

export function parsePlace(params: { get: (key: string) => string | null }): DrivePlace {
  const folder = params.get("pasta");
  if (folder) return { kind: "folder", id: folder };
  const discipline = params.get("disciplina");
  if (discipline) return { kind: "discipline", id: discipline };
  return params.get("anteriores") ? { kind: "previous" } : { kind: "root" };
}

export function placeHref(place: DrivePlace) {
  const base = "/dashboard/arquivos";
  if (place.kind === "folder") return `${base}?pasta=${encodeURIComponent(place.id)}`;
  if (place.kind === "discipline") return `${base}?disciplina=${encodeURIComponent(place.id)}`;
  return place.kind === "previous" ? `${base}?anteriores=1` : base;
}

export function childFolders<T extends DriveFolder>(folders: T[], place: DrivePlace): T[] {
  if (place.kind === "previous") return [];
  if (place.kind === "folder") return folders.filter((folder) => folder.parentId === place.id);
  const disciplineId = place.kind === "discipline" ? place.id : null;
  return folders.filter((folder) => folder.parentId === null && folder.disciplineId === disciplineId);
}

export function filesIn<T extends DriveFile>(files: T[], place: DrivePlace): T[] {
  if (place.kind === "previous") return [];
  if (place.kind === "folder") return files.filter((file) => file.folderId === place.id);
  const disciplineId = place.kind === "discipline" ? place.id : null;
  return files.filter((file) => !file.folderId && file.disciplineId === disciplineId);
}

/** Da pasta mais externa até a pasta aberta. */
export function folderTrail<T extends DriveFolder>(folders: T[], id: string): T[] {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const trail: T[] = [];
  const seen = new Set<string>();
  let current = byId.get(id);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    trail.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return trail;
}

export function subtreeIds(folders: DriveFolder[], id: string): Set<string> {
  const found = new Set([id]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const folder of folders) {
      if (folder.parentId && found.has(folder.parentId) && !found.has(folder.id)) {
        found.add(folder.id);
        grew = true;
      }
    }
  }
  return found;
}

export const isExpired = (expiresAt: string) => Date.parse(expiresAt) <= Date.now();

export type MoveOption = { key: string; label: string; depth: number; folderId: string | null; disciplineId: string | null };

/** Destinos em árvore: disciplinas com suas pastas, depois as pastas livres. */
export function buildMoveOptions(disciplines: { id: string; name: string }[], folders: DriveFolder[], excluded: Set<string> = new Set()): MoveOption[] {
  const options: MoveOption[] = [];
  const addChildren = (parentId: string | null, disciplineId: string | null, depth: number) => {
    for (const folder of folders) {
      if (folder.parentId !== parentId || excluded.has(folder.id)) continue;
      if (parentId === null && folder.disciplineId !== disciplineId) continue;
      options.push({ key: `folder:${folder.id}`, label: folder.name, depth, folderId: folder.id, disciplineId: folder.disciplineId });
      addChildren(folder.id, disciplineId, depth + 1);
    }
  };
  for (const discipline of disciplines) {
    options.push({ key: `discipline:${discipline.id}`, label: discipline.name, depth: 0, folderId: null, disciplineId: discipline.id });
    addChildren(null, discipline.id, 1);
  }
  addChildren(null, null, 0);
  return options;
}

/** Classificar aceita disciplina ou pasta: pastas vêm com o prefixo `folder:`. */
export function classifyPayload(value: string) {
  return value.startsWith("folder:") ? { folderId: value.slice("folder:".length) } : { disciplineId: value };
}
