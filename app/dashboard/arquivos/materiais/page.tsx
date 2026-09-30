import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconLibraryPlusFilled } from "@tabler/icons-react";
export default function PageMateriais() {
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        headerTitle="Materiais da disciplina"
        message="TConsulte e gerencie todos os PDFs, slides e listas de exercícios salvos "
        Actions={
          <>
            <Dashboard.Arquivos.VisaoGeral.SearchDialog />
            <Button size="lg" className="h-12">
              <IconLibraryPlusFilled /> Adicionar material
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-5">
        <Dashboard.Arquivos.VisaoGeral.Search filters={["Filtro 1", "Filtro 2", "Filtro 3"]} />
        <Dashboard.Arquivos.Documents />
        <Dashboard.Arquivos.Upload />
      </div>
    </div>
  );
}
