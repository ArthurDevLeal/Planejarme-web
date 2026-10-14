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
  description: string;
  disciplines: Discipline[];
  onDiscard?: () => void | Promise<void | boolean>;
  onClassify?: (values: InboxClassifyFormValues) => void | Promise<void | boolean>;
  isSubmitting?: boolean;
  isDiscarding?: boolean;
}

export function InboxCard({
  title,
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
        <Dashboard.Card.Title>{title}</Dashboard.Card.Title>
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
