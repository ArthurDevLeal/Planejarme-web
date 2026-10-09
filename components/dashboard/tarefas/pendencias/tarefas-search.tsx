import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  IconAdjustments,
  IconLayoutKanbanFilled,
  IconListCheckFilled,
  IconTrashFilled,
} from "@tabler/icons-react";

interface DisciplineSearchProps {
  filters: string[];
  view: "list" | "kanban";
  onViewChange: (view: "list" | "kanban") => void;
}

export function TarefasSearch({ filters, view, onViewChange }: DisciplineSearchProps) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="task-search">Buscar tarefas</Label>
      <div className="flex min-w-0 flex-wrap gap-2">
        <Input
          id="task-search"
          className="min-w-0 flex-1 basis-48"
          placeholder="Digite aqui para pesquisar sua matéria"
        />
        <Button size="icon-lg" className="size-12" aria-label="Filtrar disciplinas">
          <IconAdjustments />
        </Button>
        <div className="flex gap-2">
          <Button
            size="icon-lg"
            variant={view === "list" ? "default" : "secondary"}
            className="size-12"
            aria-label="Visualização em lista"
            aria-pressed={view === "list"}
            onClick={() => onViewChange("list")}
          >
            <IconListCheckFilled />
          </Button>
          <Button
            size="icon-lg"
            variant={view === "kanban" ? "default" : "secondary"}
            className="size-12"
            aria-label="Visualização Kanban"
            aria-pressed={view === "kanban"}
            onClick={() => onViewChange("kanban")}
          >
            <IconLayoutKanbanFilled />
          </Button>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {filters.map((filter, index) => (
          <div
            key={`${filter}-${index}`}
            className="flex w-fit items-center gap-1 rounded-full border border-muted-foreground px-3 py-1 opacity-60"
          >
            <p className="text-xs font-medium">{filter}</p>
            <span className="text-destructive" aria-hidden="true">
              <IconTrashFilled className="size-4" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
