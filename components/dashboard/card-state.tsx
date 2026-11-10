"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

export interface AsyncCardProps {
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  emptyMessage?: string;
}

export const cardRequests = {
  today: "Aulas de hoje",
  "today-tasks": "Tarefas de hoje",
  subjects: "Resumo de disciplinas",
  "today-inbox": "Inbox de hoje",
  disciplines: "Disciplinas",
  "absence-summary": "Resumo de frequência",
  absences: "Faltas por disciplina",
  "grade-summary": "Resumo de notas",
  evaluations: "Avaliações",
  "final-grade": "Nota final",
  documents: "Documentos",
  shortcuts: "Atalhos",
  "file-inbox": "Classificação da inbox",
  "overview-inbox": "Arquivos pendentes",
  resources: "Links de disciplinas",
  "tasks-board": "Quadro Kanban",
  "calendar-events": "Eventos do calendário",
  "calendar-details": "Detalhes do evento",
  "statistics-summary": "Indicadores de desempenho",
  "statistics-table": "Comparativo por disciplina",
  "statistics-absences": "Distribuição do limite de faltas",
  "statistics-evolution": "Evolução das notas",
  "statistics-averages": "Média por disciplina",
  "statistics-deliveries": "Entregas das tarefas",
  "statistics-insights": "Insights do semestre",
} as const;
export type CardRequest = keyof typeof cardRequests;
type PreviewState = "success" | "loading" | "empty" | "error";
const PreviewContext = createContext<{
  request: CardRequest | "all";
  state: PreviewState;
} | null>(null);
const subscribe = (callback: () => void) => {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
};

export function CardPreviewProvider({ children }: { children: ReactNode }) {
  usePathname();
  const enabled = useSyncExternalStore(
    subscribe,
    () =>
      process.env.NODE_ENV === "development" &&
      new URLSearchParams(window.location.search).has("skeletons"),
    () => false,
  );
  const [request, setRequest] = useState<CardRequest | "all">("all");
  const [state, setState] = useState<PreviewState>("loading");
  const [open, setOpen] = useState(false);
  return (
    <PreviewContext.Provider value={enabled ? { request, state } : null}>
      {children}
      {enabled && (
        <div className="fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)] rounded-2xl border bg-card p-3 shadow-xl">
          <button
            type="button"
            className="min-h-11 text-sm font-semibold"
            aria-expanded={open}
            aria-controls="card-preview-controls"
            onClick={() => setOpen(!open)}
          >
            Estados dos cards (dev)
          </button>
          {open && (
            <div id="card-preview-controls" className="flex flex-col gap-2">
              <label className="text-xs" htmlFor="card-preview-request">
                Requisição
              </label>
              <select
                id="card-preview-request"
                className="min-h-11 max-w-full rounded-lg border bg-card px-2 text-sm"
                value={request}
                onChange={(e) =>
                  setRequest(e.target.value as CardRequest | "all")
                }
              >
                <option value="all">Todos os cards</option>
                {Object.entries(cardRequests).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <label className="text-xs" htmlFor="card-preview-state">
                Estado
              </label>
              <select
                id="card-preview-state"
                className="min-h-11 rounded-lg border bg-card px-2 text-sm"
                value={state}
                onChange={(e) => setState(e.target.value as PreviewState)}
              >
                <option value="loading">Carregando</option>
                <option value="success">Conteúdo real</option>
                <option value="empty">Vazio</option>
                <option value="error">Erro</option>
              </select>
            </div>
          )}
        </div>
      )}
    </PreviewContext.Provider>
  );
}

export function useCardState(
  props: AsyncCardProps,
  request?: CardRequest,
): AsyncCardProps {
  const preview = useContext(PreviewContext);
  const explicit =
    props.isLoading !== undefined ||
    props.error !== undefined ||
    props.isEmpty !== undefined;
  if (
    explicit ||
    !request ||
    !preview ||
    (preview.request !== "all" && preview.request !== request)
  )
    return props;
  return {
    isLoading: preview.state === "loading",
    isEmpty: preview.state === "empty",
    error:
      preview.state === "error"
        ? "Não foi possível carregar os dados. Tente novamente."
        : null,
  };
}
