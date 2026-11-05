"use client";

import { Button } from "@/components/ui/button";
import { IconMinus, IconPlus } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";

// Sem `suspense={false}` cada página suspende a árvore, volta a rolagem ao topo e erros viram tela de falha.
// A documentação pede o worker no mesmo módulo que usa <Document> e <Page>.
pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

const ZOOMS = [0.75, 1, 1.25, 1.5, 2];
const A4_RATIO = 1.414;
const MAX_PAGE_WIDTH = 860;

function LazyPage({ number, width, root, onVisible }: { number: number; width: number; root: HTMLElement | null; onVisible: (page: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(number === 1);

  // Apostilas têm centenas de páginas: só desenha o que está perto da tela.
  useEffect(() => {
    const element = ref.current;
    if (!element || !root) return;
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && setMounted(true), { root, rootMargin: "600px 0px" });
    const current = new IntersectionObserver(([entry]) => entry.isIntersecting && onVisible(number), { root, rootMargin: "-50% 0px" });
    near.observe(element);
    current.observe(element);
    return () => {
      near.disconnect();
      current.disconnect();
    };
  }, [number, onVisible, root]);

  return (
    <div ref={ref} style={{ minHeight: mounted ? undefined : width * A4_RATIO, width }} className="mx-auto overflow-hidden rounded-lg bg-white shadow-[0_1px_3px_rgb(20_40_100/0.1)]">
      {mounted && <Page pageNumber={number} width={width} loading={null} suspense={false} renderAnnotationLayer={false} />}
    </div>
  );
}

export default function PdfView({ url, onFail }: { url: string; onFail: () => void }) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [pages, setPages] = useState(0);
  const [current, setCurrent] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [available, setAvailable] = useState(0);

  useEffect(() => {
    if (!root) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(root);
    return () => observer.disconnect();
  }, [root]);

  const width = Math.min(Math.max(available - 32, 200), MAX_PAGE_WIDTH) * zoom;
  const step = ZOOMS.indexOf(zoom);

  return (
    <div ref={setRoot} className="relative h-full overflow-auto">
      <Document
        file={url}
        loading={null}
        suspense={false}
        onLoadSuccess={(pdf) => setPages(pdf.numPages)}
        onLoadError={onFail}
        onSourceError={onFail}
        className="flex w-fit min-w-full flex-col gap-4 p-4 pb-20"
      >
        {available > 0 && Array.from({ length: pages }, (_, index) => (
          <LazyPage key={index} number={index + 1} width={width} root={root} onVisible={setCurrent} />
        ))}
      </Document>

      {pages > 0 && (
        <div className="sticky bottom-4 left-0 mx-auto -mt-16 flex w-fit items-center gap-1 rounded-full bg-card p-1 shadow-[0_1px_2px_rgb(20_40_100/0.08),0_8px_20px_-10px_rgb(20_40_100/0.25)]">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Diminuir zoom" disabled={step === 0} onClick={() => setZoom(ZOOMS[step - 1])}>
            <IconMinus className="size-4" />
          </Button>
          <span className="w-12 text-center text-xs tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Aumentar zoom" disabled={step === ZOOMS.length - 1} onClick={() => setZoom(ZOOMS[step + 1])}>
            <IconPlus className="size-4" />
          </Button>
          <span className="border-l border-foreground/[0.08] px-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
            Página {current} de {pages}
          </span>
        </div>
      )}
    </div>
  );
}
