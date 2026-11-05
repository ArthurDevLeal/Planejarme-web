"use client";

import { useMemo, useState } from "react";
import type { AsyncCardProps } from "../card-state";
import { ShortcutsSkeleton } from "../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import { DisciplineSelect } from "./discipline-select";
import { DeleteMaterialDialog } from "./delete-material-dialog";
import { useArquivosContext } from "./visao-geral/context";
import { filterMaterials, formatDomain } from "@/lib/arquivos-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SmoothBox } from "@/components/ui/smooth-box";
import { toast } from "@/components/ui/toast";
import { NewRecord } from "@/components/dashboard/new-record";
import {
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconSearch,
  IconTrash,
  IconWorld,
  IconX } from "@tabler/icons-react";

export function ShortcutsCard(state: AsyncCardProps) {
  const {
    resourceLinks,
    disciplines,
    deleteMaterial,
    searchQuery,
    setSearchQuery,
    selectedDiscipline,
    setSelectedDiscipline,
    isLoading } = useArquivosContext();

  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredShortcuts = useMemo(() => {
    return filterMaterials(
      resourceLinks,
      searchQuery,
      "Todos",
      selectedDiscipline,
      disciplines,
    );
  }, [resourceLinks, searchQuery, selectedDiscipline, disciplines]);

  function getDestinationUrl(url: string): string {
    const trimmed = (url || "").trim();
    if (!trimmed) return "#";
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  }

  async function handleCopy(url: string, id: string) {
    const copyTarget = getDestinationUrl(url);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(copyTarget);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = copyTarget;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      toast.add({
        title: "Link copiado!",
        description: "O link foi copiado para sua área de transferência." });
    } catch {
      toast.add({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o link.",
        type: "error" });
    }
  }

  async function handleDeleteConfirm(id: string) {
    setIsDeleting(true);
    try {
      await deleteMaterial(id);
      setMaterialToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  }

  function handleClearFilters() {
    setSearchQuery("");
    setSelectedDiscipline("all");
  }

  const isFiltering =
    Boolean(searchQuery.trim()) ||
    (Boolean(selectedDiscipline) &&
      selectedDiscipline !== "all" &&
      selectedDiscipline.toLowerCase() !== "todas as matérias" &&
      selectedDiscipline.toLowerCase() !== "todas");

  return (
    <>
      <Dashboard.Card
        {...state}
        requestKey="shortcuts"
        skeleton={<ShortcutsSkeleton />}
        isLoading={state.isLoading ?? isLoading}
      >
        <Dashboard.Card.Header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Dashboard.Card.Title>Seus atalhos e links</Dashboard.Card.Title>
            <Dashboard.Card.Description>
              Acesse seus links rápidos ou pesquise por título, domínio e matéria.
            </Dashboard.Card.Description>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DisciplineSelect allowGeneral={true} />
          </div>
        </Dashboard.Card.Header>

        <Dashboard.Card.Content className="flex flex-col gap-6">
          {/* Sem nenhum atalho salvo */}
          {resourceLinks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center rounded-2xl border border-dashed border-border/80 bg-muted/20">
              <h3 className="text-base font-semibold text-foreground">
                Nenhum atalho salvo ainda
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Salve os links que você abre toda semana, como o portal da faculdade.
              </p>
              <div className="mt-5">
                <NewRecord.SingleFormDialog
                  type="shortcut"
                  disciplines={disciplines}
                  triggerLabel="Adicionar atalho"
                  title="Adicionar atalho"
                  description="Informe um nome e o link que deseja guardar."
                  triggerClassName="rounded-full"
                />
              </div>
            </div>
          ) : (
            <>
              {/* Barra de pesquisa no topo */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 min-w-0 max-w-lg">
                  <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar atalhos"
                    className="h-10 pl-9 pr-9 text-xs rounded-full"
                    aria-label="Buscar atalhos"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Limpar texto de busca"
                    >
                      <IconX className="size-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>
                    {filteredShortcuts.length}{" "}
                    {filteredShortcuts.length === 1 ? "atalho" : "atalhos"}
                  </span>
                  {isFiltering && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearFilters}
                      className="h-7 text-xs px-2 text-primary hover:text-primary/80"
                    >
                      Limpar filtros
                    </Button>
                  )}
                </div>
              </div>

              {filteredShortcuts.length === 0 ? (
                /* Busca sem resultados */
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center rounded-2xl border border-dashed border-border/80 bg-muted/20">
                  <h3 className="text-base font-semibold text-foreground">
                    Nenhum atalho encontrado
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Nenhum atalho corresponde aos filtros aplicados. Tente buscar por outro termo ou limpar os filtros.
                  </p>
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearFilters}
                      className="rounded-full text-xs"
                    >
                      Limpar filtros de busca
                    </Button>
                  </div>
                </div>
              ) : (
                /* Grid de Cards Interativos */
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredShortcuts.map((shortcut) => {
                    const domain = formatDomain(shortcut.url);
                    const discipline = shortcut.discipline?.name
                      ? shortcut.discipline
                      : disciplines.find((d) => d.id === shortcut.disciplineId);
                    const subjectName = discipline?.name ?? "Geral";

                    return (
                      // clip-path cuts box-shadow, so the shadow lives on this wrapper as a drop-shadow.
                      <div
                        key={shortcut.id}
                        className="group drop-shadow-xs transition-[filter] hover:drop-shadow-sm [--shortcut-border:color-mix(in_oklch,var(--border)_70%,transparent)] hover:[--shortcut-border:color-mix(in_oklch,var(--primary)_40%,transparent)]"
                      >
                      <SmoothBox
                        radius={28}
                        border={1}
                        borderTop="var(--shortcut-border)"
                        borderBottom="var(--shortcut-border)"
                        fill="var(--card)"
                        className="h-full"
                        innerClassName="relative flex flex-col justify-between gap-4 p-5"
                      >
                        {/* Linha superior: Tag da matéria e botão de exclusão */}
                        <div className="flex items-center justify-between gap-2">
                          {discipline?.name ? (
                            <Badge
                              variant="secondary"
                              className="max-w-[180px] truncate font-medium text-[11px]"
                              title={subjectName}
                            >
                              {subjectName}
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="text-muted-foreground font-medium text-[11px]"
                            >
                              Geral
                            </Badge>
                          )}

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 rounded-full text-muted-foreground opacity-60 transition-opacity hover:opacity-100 hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                            onClick={() => setMaterialToDelete(shortcut)}
                            aria-label={`Excluir atalho ${shortcut.title}`}
                            title="Excluir atalho"
                          >
                            <IconTrash className="size-4" />
                          </Button>
                        </div>

                        {/* Miolo do Card: Título e Domínio */}
                        <div className="flex flex-col gap-1 min-w-0">
                          <h4
                            className="text-base font-semibold text-foreground truncate"
                            title={shortcut.title}
                          >
                            {shortcut.title}
                          </h4>

                          <div
                            className="flex items-center gap-1.5 text-xs text-muted-foreground truncate"
                            title={shortcut.url}
                          >
                            <IconWorld className="size-3.5 shrink-0 text-muted-foreground/70" />
                            <span className="truncate">{domain || shortcut.url}</span>
                          </div>
                        </div>

                        {/* Linha inferior de ações: Abrir link e Copiar link */}
                        <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                          <Button
                            nativeButton={false}
                            render={
                              <a
                                href={getDestinationUrl(shortcut.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            }
                            size="sm"
                            variant="outline"
                            className="flex-1 h-9 rounded-full text-xs font-medium cursor-pointer"
                          >
                            Abrir link
                            <IconExternalLink className="size-3.5 ml-1 shrink-0" />
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            className="size-9 shrink-0 rounded-full cursor-pointer hover:border-primary/50"
                            onClick={() => handleCopy(shortcut.url, shortcut.id)}
                            aria-label="Copiar link"
                            title="Copiar link"
                          >
                            {copiedId === shortcut.id ? (
                              <IconCheck className="size-4 text-primary" />
                            ) : (
                              <IconCopy className="size-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </SmoothBox>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </Dashboard.Card.Content>
      </Dashboard.Card>

      <DeleteMaterialDialog
        material={materialToDelete}
        open={materialToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setMaterialToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        itemTypeLabel="atalho"
      />
    </>
  );
}
