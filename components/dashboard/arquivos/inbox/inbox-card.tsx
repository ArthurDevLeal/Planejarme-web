import { Dashboard } from "@/components/dashboard";

interface Discipline {
  value: string;
  label: string;
}

interface InboxCardProps {
  title: string;
  description: string;
  disciplines: Discipline[];
  onDiscard?: () => void;
}

export function InboxCard({ title, description, disciplines, onDiscard }: InboxCardProps) {
  return (
    <Dashboard.Card>
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>{title}</Dashboard.Card.Title>
        <Dashboard.Card.Description>{description}</Dashboard.Card.Description>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.Arquivos.Inbox.Form disciplines={disciplines} onDiscard={onDiscard} />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
