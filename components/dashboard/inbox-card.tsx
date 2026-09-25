import { IconFilesFilled } from "@tabler/icons-react";
import { Card } from "./card";
import { Dashboard } from ".";

export interface InboxFile {
  id: string;
  name: string;
}

interface InboxCardProps {
  files: InboxFile[];
}

export function InboxCard({ files }: InboxCardProps) {
  return (
    <Dashboard.Card className="w-fit">
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>Caixa de entrada</Dashboard.Card.Title>
        <Dashboard.Card.Description>
          Você possui {files.length} novos arquivos/links para classificar.
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="flex flex-col gap-2">
        {files.map((file) => (
          <div key={file.id} className="flex gap-1 items-center">
            <IconFilesFilled className="text-destructive" />
            <p className="text-muted-foreground font-medium text-sm">{file.name}</p>
          </div>
        ))}
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer>Organizar caixa de entrada</Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}