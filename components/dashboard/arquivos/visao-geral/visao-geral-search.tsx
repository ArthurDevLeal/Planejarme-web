"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconAdjustments, IconChecks, IconTrashFilled, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useArquivosContext } from "./context";

interface VisaoGeralSearchProps {
  filters?: string[];
}

const defaultFilters = ["PDFs", "Documentos", "Links"];

export function VisaoGeralSearch({ filters = defaultFilters }: VisaoGeralSearchProps) {
  const {
    searchQuery,
    setSearchQuery,
    selectedFilter,
    setSelectedFilter,
    disciplines,
    selectedDiscipline,
    setSelectedDiscipline,
  } = useArquivosContext();

  function toggleFilter(filter: string) {
    if (selectedFilter.toLowerCase() === filter.toLowerCase()) {
      setSelectedFilter("Todos");
    } else {
      setSelectedFilter(filter);
    }
  }

  function toggleDiscipline(disciplineId: string) {
    if (
      selectedDiscipline === disciplineId ||
      selectedDiscipline.toLowerCase() === disciplineId.toLowerCase()
    ) {
      setSelectedDiscipline("all");
    } else {
      setSelectedDiscipline(disciplineId);
    }
  }

  const hasActiveFilter =
    (Boolean(selectedFilter) &&
      selectedFilter.toLowerCase() !== "todos" &&
      selectedFilter.toLowerCase() !== "todas" &&
      selectedFilter.toLowerCase() !== "all") ||
    (Boolean(selectedDiscipline) &&
      selectedDiscipline.toLowerCase() !== "all" &&
      selectedDiscipline.toLowerCase() !== "todas as matérias" &&
      selectedDiscipline.toLowerCase() !== "todas as materias" &&
      selectedDiscipline.toLowerCase() !== "todas");

  function handleResetAll() {
    setSelectedFilter("Todos");
    setSelectedDiscipline("all");
    setSearchQuery("");
  }

  // Deduplicar tags customizadas que sejam "Todos" ou já estejam em disciplines
  const displayFilters = filters.filter((f) => {
    const fLower = f.toLowerCase();
    if (fLower === "todos" || fLower === "todas" || fLower === "all") return false;
    return !disciplines.some(
      (d) => d.id.toLowerCase() === fLower || d.name.toLowerCase() === fLower,
    );
  });

  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="discipline-search">Buscador de matérias e arquivos</Label>
      <div className="flex min-w-0 flex-wrap gap-2">
        <div className="relative flex-1 min-w-0 basis-48">
          <Input
            id="discipline-search"
            className="w-full pr-8"
            placeholder="Digite aqui para pesquisar por nome do arquivo ou matéria..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Limpar busca"
            >
              <IconX className="size-4" />
            </button>
          )}
        </div>
        <Button
          size="icon-lg"
          className="size-12"
          aria-label="Filtrar disciplinas"
          aria-pressed={!hasActiveFilter && !searchQuery}
          onClick={handleResetAll}
          variant={!hasActiveFilter && !searchQuery ? "default" : "outline"}
          title="Ver todos os arquivos"
        >
          <IconAdjustments />
        </Button>
        <Button
          size="icon-lg"
          className="size-12"
          aria-label="Filtro ativo"
          aria-pressed={hasActiveFilter}
          onClick={hasActiveFilter ? handleResetAll : undefined}
          variant={hasActiveFilter ? "default" : "outline"}
          title={hasActiveFilter ? "Filtros aplicados (clique para limpar)" : "Nenhum filtro aplicado"}
        >
          <IconChecks />
        </Button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {displayFilters.map((filter) => {
          const isSelected = selectedFilter.toLowerCase() === filter.toLowerCase();
          return (
            <button
              key={filter}
              type="button"
              onClick={() => toggleFilter(filter)}
              aria-label={`Filtrar por ${filter}`}
              aria-pressed={isSelected}
              className={cn(
                "flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer",
                isSelected
                  ? "border-primary bg-primary/10 text-primary opacity-100 shadow-xs"
                  : "border-muted-foreground/40 text-muted-foreground opacity-70 hover:opacity-100",
              )}
            >
              <span>{filter}</span>
              {isSelected ? (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFilter("Todos");
                  }}
                  className="text-destructive hover:opacity-80"
                  aria-hidden="true"
                >
                  <IconTrashFilled className="size-3.5" />
                </span>
              ) : null}
            </button>
          );
        })}

        {disciplines.length > 0 && displayFilters.length > 0 && (
          <div
            className="h-4 w-px bg-border/60 mx-1 hidden sm:block"
            aria-hidden="true"
          />
        )}

        {disciplines.map((d) => {
          const isSelected =
            selectedDiscipline === d.id ||
            selectedDiscipline.toLowerCase() === d.id.toLowerCase() ||
            Boolean(d.name && selectedDiscipline.toLowerCase() === d.name.toLowerCase());

          return (
            <button
              key={d.id}
              type="button"
              onClick={() => toggleDiscipline(d.id)}
              aria-label={`Filtrar por ${d.name}`}
              aria-pressed={isSelected}
              className={cn(
                "flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer",
                isSelected
                  ? "border-primary bg-primary/10 text-primary opacity-100 shadow-xs"
                  : "border-muted-foreground/40 text-muted-foreground opacity-70 hover:opacity-100",
              )}
            >
              <span>{d.name}</span>
              {isSelected ? (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDiscipline("all");
                  }}
                  className="text-destructive hover:opacity-80"
                  aria-hidden="true"
                >
                  <IconTrashFilled className="size-3.5" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
