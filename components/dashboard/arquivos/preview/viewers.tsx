"use client";

import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { IconLoader2 } from "@tabler/icons-react";
import { useEffect, useState } from "react";

export const MAX_TEXT_CHARS = 100_000;
export const MAX_SHEET_ROWS = 500;

interface ViewerProps {
  url: string;
  onFail: () => void;
}

export function PreviewLoading() {
  return (
    <div role="status" className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
      <IconLoader2 className="size-5 animate-spin" aria-hidden /> Abrindo arquivo...
    </div>
  );
}

/** Baixa e converte só depois de abrir: as bibliotecas de Office não entram no carregamento da página. */
function useConverted<T>(url: string, onFail: () => void, convert: (response: Response) => Promise<T>) {
  const [value, setValue] = useState<T | null>(null);

  useEffect(() => {
    let active = true;
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return convert(response);
      })
      .then((result) => active && setValue(() => result))
      .catch(() => active && onFail());
    return () => {
      active = false;
    };
    // `convert` é fixo em cada visualizador.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, onFail]);

  return value;
}

export function ImageView({ url, title, onFail }: ViewerProps & { title: string }) {
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className={cn("h-full overflow-auto p-4", !zoomed && "flex items-center justify-center")}>
      {/* A URL é assinada e temporária, então o otimizador do next/image não se aplica. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={title}
        onError={onFail}
        onClick={() => setZoomed((value) => !value)}
        className={cn("rounded-lg", zoomed ? "max-w-none cursor-zoom-out" : "max-h-full max-w-full cursor-zoom-in object-contain")}
      />
    </div>
  );
}

export function TextView({ url, onFail }: ViewerProps) {
  const text = useConverted(url, onFail, (response) => response.text());
  if (text === null) return <PreviewLoading />;

  return (
    <div className="h-full overflow-auto p-4">
      <pre className="mx-auto max-w-3xl rounded-lg bg-white p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
        {text.slice(0, MAX_TEXT_CHARS)}
      </pre>
      {text.length > MAX_TEXT_CHARS && <p className="mt-3 text-center text-xs text-muted-foreground">Mostrando só o começo. Baixe o arquivo para ler tudo.</p>}
    </div>
  );
}

// O Mammoth não sanitiza o documento: o HTML roda em iframe com sandbox vazio, sem script nem acesso à página.
const WORD_PAGE = (body: string) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<style>body{margin:0 auto;max-width:44rem;padding:2.5rem 1.5rem;font:15px/1.6 system-ui,sans-serif;color:#0B1530;overflow-wrap:anywhere}
img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #D9E2F4;padding:.4rem .6rem}a{color:#2E5ED5}</style>
</head><body>${body}</body></html>`;

export function WordView({ url, title, onFail }: ViewerProps & { title: string }) {
  const html = useConverted(url, onFail, async (response) => {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.convertToHtml({ arrayBuffer: await response.arrayBuffer() });
    return WORD_PAGE(value);
  });
  if (html === null) return <PreviewLoading />;

  return (
    <div className="h-full p-4">
      <iframe title={`Conteúdo de ${title}`} sandbox="" srcDoc={html} className="mx-auto block h-full w-full max-w-3xl rounded-lg bg-white" />
    </div>
  );
}

function cellText(value: unknown) {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toLocaleDateString("pt-BR", { timeZone: "UTC" });
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  return String(value);
}

export function SheetView({ url, onFail }: ViewerProps) {
  const [active, setActive] = useState(0);
  const sheets = useConverted(url, onFail, async (response) => {
    const { default: readExcelFile } = await import("read-excel-file/browser");
    return readExcelFile(await response.blob());
  });
  if (sheets === null) return <PreviewLoading />;

  const rows = sheets[active]?.data ?? [];

  return (
    <div className="flex h-full flex-col">
      {sheets.length > 1 && (
        <div role="group" aria-label="Planilhas" className="scrollbar-none flex shrink-0 gap-1 overflow-x-auto p-3 pb-0">
          {sheets.map((sheet, index) => (
            <button
              key={sheet.sheet}
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={cn("min-h-9 shrink-0 rounded-full px-3 text-sm font-medium transition-colors", index === active ? "bg-card text-foreground" : "text-muted-foreground hover:bg-foreground/[0.04]")}
            >
              {sheet.sheet}
            </button>
          ))}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-auto p-3">
        <div className="w-fit min-w-full rounded-lg bg-white">
          <Table>
            <TableBody>
              {rows.slice(0, MAX_SHEET_ROWS).map((row, rowIndex) => (
                <TableRow key={rowIndex} className={cn(rowIndex === 0 && "font-semibold")}>
                  {row.map((cell, cellIndex) => (
                    <TableCell key={cellIndex} className="max-w-72 truncate tabular-nums" title={cellText(cell)}>
                      {cellText(cell)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {rows.length > MAX_SHEET_ROWS && <p className="mt-3 text-center text-xs text-muted-foreground">Mostrando as primeiras {MAX_SHEET_ROWS} linhas de {rows.length}.</p>}
        {rows.length === 0 && <p className="mt-3 text-center text-xs text-muted-foreground">Esta planilha está vazia.</p>}
      </div>
    </div>
  );
}
