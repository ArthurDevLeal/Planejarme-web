"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { IconSearch, IconX } from "@tabler/icons-react";
import { useArquivosContext } from "./context";

const typeFilters = ["PDFs", "Documentos", "Imagens"];

export function VisaoGeralSearch() {
  const { searchQuery, setSearchQuery, selectedFilter, setSelectedFilter } = useArquivosContext();
  const isFiltering = selectedFilter !== "Todos" || Boolean(searchQuery);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor="file-search" className="sr-only">Buscar arquivos</Label>
      <div className="relative">
        <IconSearch className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          id="file-search"
          className="w-full px-10"
          placeholder="Buscar em todos os arquivos"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
        {searchQuery && (
          <button type="button" onClick={() => setSearchQuery("")} className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center text-muted-foreground hover:text-foreground" aria-label="Limpar busca">
            <IconX className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {typeFilters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setSelectedFilter(selectedFilter === filter ? "Todos" : filter)}
            aria-label={`Filtrar por ${filter}`}
            aria-pressed={selectedFilter === filter}
            className={cn(
              "min-h-9 rounded-full px-3 text-sm font-medium transition-colors",
              selectedFilter === filter ? "bg-card text-foreground shadow-[0_1px_2px_rgb(20_40_100/0.06)]" : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
            )}
          >
            {filter}
          </button>
        ))}
        {isFiltering && (
          <Button type="button" variant="ghost" size="sm" className="text-primary hover:text-primary" onClick={() => { setSelectedFilter("Todos"); setSearchQuery(""); }}>
            Limpar filtros
          </Button>
        )}
      </div>
    </div>
  );
}
