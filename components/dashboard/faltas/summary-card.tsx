import type { AsyncCardProps } from "../card-state";
import { AttendanceSummarySkeleton } from "../skeletons/academic";
import { Dashboard } from "@/components/dashboard";
import type { ComponentType } from "react";

interface SummaryCardProps extends AsyncCardProps {
  count: number;
  label: string;
  status: string;
  icon: ComponentType<{ className?: string }>;
  iconClassName: string;
  statusClassName: string;
}

export function SummaryCard(props: SummaryCardProps) {
  const {
    count,
    label,
    status,
    icon: Icon,
    iconClassName,
    statusClassName,
    isLoading,
    error,
    isEmpty,
    emptyMessage,
  } = props;
  return (
    <Dashboard.Card
      className="min-w-0 w-full"
      isLoading={isLoading}
      error={error}
      isEmpty={isEmpty}
      emptyMessage={emptyMessage}
      requestKey="absence-summary"
      skeleton={<AttendanceSummarySkeleton {...props} />}
    >
      <Dashboard.Card.Content className="flex items-center gap-2">
        <div
          className={`flex size-11 items-center justify-center rounded-full ${iconClassName}`}
        >
          <Icon className="size-6" />
        </div>
        <div className="flex flex-col">
          <p className="font-heading text-lg font-medium">
            <span className="text-xl">{count}</span>{" "}
            <span className="text-muted-foreground">{label}</span>
          </p>
          <p className={`text-xs ${statusClassName}`}>{status}</p>
        </div>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
