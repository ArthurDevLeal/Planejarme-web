import type { AsyncCardProps } from "../card-state";
import { ShortcutsSkeleton } from "../skeletons/files";
import { Dashboard } from "@/components/dashboard";

export function ShortcutsCard(state: AsyncCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="shortcuts"
      skeleton={<ShortcutsSkeleton />}
    >
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>Seus atalhos</Dashboard.Card.Title>
        <Dashboard.Card.Description>
          Links importantes para acessar rapidamente durante o semestre.
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <p className="text-sm text-muted-foreground">
          Seus atalhos adicionados aparecerão aqui.
        </p>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
