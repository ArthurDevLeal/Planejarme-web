import type { AsyncCardProps } from "../../card-state";
import { FileInboxSkeleton } from "../../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import type { InboxClassifyFormValues } from "@/schemas/dashboard/inbox-schema";

interface Discipline {
  value: string;
  label: string;
}

interface InboxCardProps extends AsyncCardProps {
  title: string;
  /** Abre a prévia do arquivo antes de classificar. */
  onPreview?: () => void;
  description: string;
  disciplines: Discipline[];
  onDiscard?: () => void | Promise<void | boolean>;
  onClassify?: (values: InboxClassifyFormValues) => void | Promise<void | boolean>;
  isSubmitting?: boolean;
  isDiscarding?: boolean;
}

export function InboxCard({
  title,
  onPreview,
  description,
  disciplines,
  onDiscard,
  onClassify,
  isSubmitting,
  isDiscarding,
  ...state
}: InboxCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="file-inbox"
      skeleton={<FileInboxSkeleton title={title} description={description} />}
    >
      <Dashboard.Card.Header>
        <Dashboard.Card.Title className="[overflow-wrap:anywhere]">
          {onPreview ? (
            <button type="button" onClick={onPreview} aria-label={`Ver prévia de ${title}`} className="text-left underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground">
              {title}
            </button>
          ) : (
            title
          )}
        </Dashboard.Card.Title>
        <Dashboard.Card.Description>{description}</Dashboard.Card.Description>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.Arquivos.Inbox.Form
          disciplines={disciplines}
          onDiscard={onDiscard}
          onSubmit={onClassify}
          isSubmitting={isSubmitting}
          isDiscarding={isDiscarding}
        />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
