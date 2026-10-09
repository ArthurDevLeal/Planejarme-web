import type { AsyncCardProps } from "../../card-state";
import { OverviewInboxSkeleton } from "../../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconExternalLinkFilled, IconFilesFilled } from "@tabler/icons-react";

const pendingFiles = Array.from({ length: 4 }, (_, index) => ({
  id: `pending-file-${index}`,
  name: "PDF_Resumo_Aula.pdf",
  receivedAt: "Recebido hoje às 10:30",
}));

export function InboxCard(state: AsyncCardProps) {
  return (
    <Dashboard.Card
      className="flex-1"
      {...state}
      requestKey="overview-inbox"
      skeleton={<OverviewInboxSkeleton files={pendingFiles} />}
    >
      <Dashboard.Card.Header className="flex-row items-center justify-between">
        <Dashboard.Card.Title>Caixa de entrada</Dashboard.Card.Title>
        <p className="text-xs text-muted-foreground">
          ({pendingFiles.length} itens pendentes)
        </p>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {pendingFiles.map((file) => (
          <div key={file.id} className="flex min-w-0 flex-col gap-2">
            <div className="flex items-center gap-2">
              <IconFilesFilled className="text-destructive" />
              <div className="flex flex-col">
                <p className="font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {file.receivedAt}
                </p>
              </div>
            </div>
            <Button className="w-fit" size="sm">
              Classificar/vincular <IconExternalLinkFilled />
            </Button>
          </div>
        ))}
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
