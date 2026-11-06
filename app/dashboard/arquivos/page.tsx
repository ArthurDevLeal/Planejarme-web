import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard";

export default function MeusArquivosPage() {
  return (
    <Dashboard.Arquivos.VisaoGeral.Root>
      {/* useSearchParams precisa de Suspense para o build estático. */}
      <Suspense>
        <Dashboard.Arquivos.MeusArquivos />
      </Suspense>
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
