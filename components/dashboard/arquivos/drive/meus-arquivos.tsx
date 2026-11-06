"use client";

import { Dashboard } from "@/components/dashboard";
import { cn } from "@/lib/utils";
import { parsePlace } from "@/lib/drive-helpers";
import { useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useArquivosContext } from "../visao-geral/context";
import { DriveBrowser } from "./drive-browser";

const subscribe = () => () => {};

export function MeusArquivos() {
  const place = parsePlace(useSearchParams());
  const { setUploadPlace } = useArquivosContext();
  // O servidor pode não ter os dados que o navegador já tem em cache: o conteúdo só aparece depois de montar.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  // O envio cai na pasta aberta, seja pelo card ou arrastando.
  useEffect(() => setUploadPlace(place), [place.kind, "id" in place ? place.id : null]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Meus arquivos"
        skyContent={<Dashboard.Arquivos.VisaoGeral.Search onSky trailing={<Dashboard.Arquivos.VisaoGeral.AddMenu place={place} />} />}
        message="Pastas das disciplinas, suas pastas e arquivos soltos"
        Actions={<Dashboard.Arquivos.VisaoGeral.Actions place={place} />}
      />

      {mounted && <div className="flex min-w-0 flex-col gap-5 @5xl/dashboard:flex-row @5xl/dashboard:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="max-md:hidden"><Dashboard.Arquivos.VisaoGeral.Search /></div>
          <DriveBrowser place={place} />
        </div>
        {/* No celular o resumo fica só na raiz: dentro de uma pasta ele empurraria os arquivos para baixo. */}
        <aside aria-label="Resumo dos arquivos" className={cn("flex w-full shrink-0 flex-col gap-5 @5xl/dashboard:w-80", place.kind !== "root" && "max-md:hidden")}>
          <div className="max-md:hidden"><Dashboard.Arquivos.Upload /></div>
          <Dashboard.Arquivos.VisaoGeral.Inbox />
          <Dashboard.Arquivos.VisaoGeral.ResourceLinks />
        </aside>
      </div>}
    </div>
  );
}
