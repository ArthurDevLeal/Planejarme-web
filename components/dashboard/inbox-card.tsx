import { IconFilesFilled } from "@tabler/icons-react";
import { Card } from "./card";

export interface InboxFile {
  id: string;
  name: string;
}

interface InboxCardProps {
  files: InboxFile[];
}

export function InboxCard({ files }: InboxCardProps) {
  return (
    <Card className="w-fit">
      <Card.Header>
        <Card.Title>Caixa de entrada</Card.Title>
        <Card.Description>
          Você possui {files.length} novos arquivos/links para classificar.
        </Card.Description>
      </Card.Header>

      <Card.Content className="flex flex-col gap-2">
        {files.map((file) => (
          <div key={file.id} className="flex gap-1 items-center">
            <IconFilesFilled className="text-destructive" />
            <p className="text-muted-foreground font-medium text-sm">{file.name}</p>
          </div>
        ))}
      </Card.Content>

      <Card.Footer>Organizar caixa de entrada</Card.Footer>
    </Card>
  );
}