"use client";

import { MenuItem } from "@/components/ui/menu";
import { Dashboard } from "@/components/dashboard";
import { toneAt } from "@/components/dashboard/tarefas/calendario/utils";
import { childFolders, filesIn, folderTrail, placeHref, type DrivePlace } from "@/lib/drive-helpers";
import { IconArrowRight, IconChevronRight, IconPencil, IconShare, IconTrash } from "@tabler/icons-react";
import { disciplineToneIndex } from "@/lib/discipline-appearance";
import { useMemo } from "react";
import { useArquivosContext } from "../visao-geral/context";
import { DriveLink, FolderTile, ItemMenu } from "./folder-tile";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function Breadcrumb({ place }: { place: DrivePlace }) {
  const { folders, allDisciplines } = useArquivosContext();
  const trail = place.kind === "folder" ? folderTrail(folders, place.id) : [];
  const disciplineId = place.kind === "discipline" ? place.id : trail[0]?.disciplineId;
  const discipline = allDisciplines.find((item) => item.id === disciplineId);

  const crumbs = [
    { label: "Meus arquivos", href: placeHref({ kind: "root" }) },
    ...(place.kind === "previous" ? [{ label: "Semestres anteriores", href: placeHref(place) }] : []),
    ...(discipline ? [{ label: discipline.name, href: placeHref({ kind: "discipline", id: discipline.id }) }] : []),
    ...trail.map((folder) => ({ label: folder.name, href: placeHref({ kind: "folder", id: folder.id }) })),
  ];

  return (
    <nav aria-label="Local atual">
      <ol className="scrollbar-none flex items-center gap-1 overflow-x-auto text-sm whitespace-nowrap">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex shrink-0 items-center gap-1">
              {index > 0 && <IconChevronRight className="size-4 text-muted-foreground" aria-hidden />}
              {last ? (
                <span aria-current="page" className="font-semibold">{crumb.label}</span>
              ) : (
                <DriveLink href={crumb.href} className="rounded-lg px-1 py-0.5 text-muted-foreground hover:text-foreground">{crumb.label}</DriveLink>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h3 className="text-sm font-semibold text-muted-foreground">{title}</h3>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(14rem,100%),1fr))] gap-2.5">{children}</div>
    </section>
  );
}

export function DriveBrowser({ place }: { place: DrivePlace }) {
  const { folders, documentMaterials, allDisciplines, disciplines, sharedKeys, drive, searchQuery, selectedFilter } = useArquivosContext();
  const searching = Boolean(searchQuery.trim()) || selectedFilter !== "Todos";

  const currentIds = useMemo(() => new Set(disciplines.map((item) => item.id)), [disciplines]);
  const toneIndex = (id: string) => {
    const current = disciplines.findIndex((item) => item.id === id);
    if (current >= 0) return disciplineToneIndex(disciplines[current], current);
    const past = allDisciplines.findIndex((item) => item.id === id);
    return disciplineToneIndex(allDisciplines[past], past);
  };
  const counts = (place: DrivePlace) => {
    const items = filesIn(documentMaterials, place).length;
    const subfolders = childFolders(folders, place).length;
    if (subfolders === 0 && items === 0) return "Vazia";
    return [subfolders > 0 ? plural(subfolders, "pasta", "pastas") : null, items > 0 ? plural(items, "arquivo", "arquivos") : null].filter(Boolean).join(", ");
  };

  const disciplineTile = (discipline: { id: string; name: string }) => {
    const here: DrivePlace = { kind: "discipline", id: discipline.id };
    return (
      <FolderTile
        key={discipline.id}
        href={placeHref(here)}
        name={discipline.name}
        detail={counts(here)}
        shared={sharedKeys.has(`discipline:${discipline.id}`)}
        tone={toneAt(toneIndex(discipline.id))}
        menu={
          <ItemMenu name={discipline.name}>
            <MenuItem onClick={() => drive.share({ kind: "discipline", id: discipline.id, name: discipline.name })}><IconShare stroke={1.6} /> Compartilhar</MenuItem>
          </ItemMenu>
        }
      />
    );
  };

  const subfolders = childFolders(folders, place);
  const pastDisciplines = allDisciplines.filter((item) => !currentIds.has(item.id));

  return (
    <>
      {!searching && place.kind !== "root" && <Breadcrumb place={place} />}

      {!searching && place.kind === "root" && disciplines.length > 0 && <Section title="Disciplinas">{disciplines.map(disciplineTile)}</Section>}
      {!searching && place.kind === "previous" && <Section title="Disciplinas">{pastDisciplines.map(disciplineTile)}</Section>}

      {!searching && (subfolders.length > 0 || (place.kind === "root" && pastDisciplines.length > 0)) && (
        <Section title={place.kind === "root" ? "Minhas pastas" : "Pastas"}>
          {subfolders.map((folder) => {
            const here: DrivePlace = { kind: "folder", id: folder.id };
            return (
              <FolderTile
                key={folder.id}
                href={placeHref(here)}
                name={folder.name}
                detail={counts(here)}
                shared={sharedKeys.has(`folder:${folder.id}`)}
                menu={
                  <ItemMenu name={folder.name}>
                    <MenuItem onClick={() => drive.share({ kind: "folder", id: folder.id, name: folder.name })}><IconShare stroke={1.6} /> Compartilhar</MenuItem>
                    <MenuItem onClick={() => drive.rename(folder)}><IconPencil stroke={1.6} /> Renomear</MenuItem>
                    <MenuItem onClick={() => drive.move({ kind: "folder", folder })}><IconArrowRight stroke={1.6} /> Mover para…</MenuItem>
                    <MenuItem destructive onClick={() => drive.remove(folder)}><IconTrash stroke={1.6} /> Mover para a lixeira</MenuItem>
                  </ItemMenu>
                }
              />
            );
          })}
          {place.kind === "root" && pastDisciplines.length > 0 && (
            <FolderTile href={placeHref({ kind: "previous" })} name="Semestres anteriores" detail={plural(pastDisciplines.length, "disciplina", "disciplinas")} />
          )}
        </Section>
      )}

      {place.kind !== "previous" && <Dashboard.Arquivos.Documents place={place} searching={searching} />}
    </>
  );
}
