import type { AsyncCardProps } from "../card-state";
import { TodayInboxSkeleton } from "../skeletons/overview";
import { Dashboard } from "@/components/dashboard";
import { IconArrowRight, IconFilesFilled } from "@tabler/icons-react";
import Link from "next/link";
import { VerdictLine } from "./verdict";

export interface InboxFile {
  id: string;
  name: string;
}

interface InboxCardProps extends AsyncCardProps {
  files: InboxFile[];
}

export function InboxCard({ files = [], isEmpty: _isEmpty, ...state }: InboxCardProps) {
  const count = files.length;
  const description =
    count === 1
      ? "Você possui 1 novo arquivo/link para classificar."
      : `Você possui ${count} novos arquivos/links para classificar.`;

  return (
    <Dashboard.Card
      className="w-full"
      {...state}
      requestKey="today-inbox"
      skeleton={<TodayInboxSkeleton files={files} />}
    >
      {count === 0 ? (
        <>
          <Dashboard.Card.Title>Caixa de entrada</Dashboard.Card.Title>
          <VerdictLine verdict={{ tone: "ok", title: "Nada para classificar", description: "O que você enviar sem disciplina fica aqui até ser organizado." }} />
          <Dashboard.Card.Footer>
            <Link href="/dashboard/arquivos">Ir para a Central de arquivos</Link>
          </Dashboard.Card.Footer>
        </>
      ) : (
        <>
          <Dashboard.Card.Header>
            <Dashboard.Card.Title>Caixa de entrada</Dashboard.Card.Title>
            <Dashboard.Card.Description>
              {description}
            </Dashboard.Card.Description>
          </Dashboard.Card.Header>

          <Dashboard.Card.Content className="flex flex-col gap-2">
            {files.slice(0, 4).map((file) => (
              <div key={file.id} className="flex gap-2 items-center min-w-0">
                <IconFilesFilled className="size-4 shrink-0 text-muted-foreground/70" />
                <p className="text-muted-foreground font-medium text-sm truncate" title={file.name}>
                  {file.name}
                </p>
              </div>
            ))}
            {count > 4 && (
              <p className="text-xs text-muted-foreground italic pt-1">
                + {count - 4} outros {count - 4 === 1 ? "item" : "itens"} na caixa de entrada
              </p>
            )}
          </Dashboard.Card.Content>

          <Dashboard.Card.Footer>
            <Link
              href="/dashboard/arquivos/inbox"
              className="text-xs font-semibold hover:text-primary transition-colors inline-flex items-center gap-1"
            >
              Organizar caixa de entrada
              <IconArrowRight className="size-3.5" />
            </Link>
          </Dashboard.Card.Footer>
        </>
      )}
    </Dashboard.Card>
  );
}
