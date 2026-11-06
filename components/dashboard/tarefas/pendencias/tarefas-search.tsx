import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconAdjustments, IconX } from "@tabler/icons-react";

interface DisciplineSearchProps {
  filters: string[];
  activeFilters?: string[];
  onToggleFilter?: (filter: string) => void;
  onRemoveFilter?: (filter: string) => void;
  search?: string;
  onSearchChange?: (value: string) => void;
}

export function TarefasSearch({
  filters,
  activeFilters = [],
  onToggleFilter,
  onRemoveFilter,
  search = "",
  onSearchChange,
}: DisciplineSearchProps) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="task-search">Buscar tarefas</Label>
      <div className="flex min-w-0 flex-wrap gap-2">
        <Input
          id="task-search"
          className="min-w-0 flex-1 basis-48"
          placeholder="Busque por tarefa ou disciplina"
          value={search}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
        <Button
          size="icon-lg"
          variant={activeFilters.length > 0 ? "default" : "secondary"}
          className="size-12"
          aria-label="Filtrar disciplinas"
          onClick={() => {
            if (activeFilters.length > 0) {
              activeFilters.forEach((f) => onToggleFilter?.(f));
            }
          }}
        >
          <IconAdjustments />
        </Button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {filters.map((filter, index) => {
          const isActive = activeFilters.includes(filter);
          return (
            <div
              key={`${filter}-${index}`}
              role="button"
              tabIndex={0}
              onClick={() => onToggleFilter?.(filter)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleFilter?.(filter);
                }
              }}
              className={`flex w-fit cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 transition-all ${
                isActive
                  ? "border-primary bg-primary/10 text-foreground font-semibold shadow-xs"
                  : "border-foreground/15 bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <p className="text-xs font-medium">{filter}</p>
              <button
                type="button"
                className="rounded-full text-muted-foreground transition-colors hover:text-foreground"
                aria-label={`Remover filtro ${filter}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFilter?.(filter);
                }}
              >
                <IconX className="size-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
