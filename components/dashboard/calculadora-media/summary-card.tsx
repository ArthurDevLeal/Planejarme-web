import { Dashboard } from "@/components/dashboard";

interface SummaryCardProps {
  title: string;
  score: string;
  description: string;
  highlight?: string;
}

export function SummaryCard({ title, score, description, highlight }: SummaryCardProps) {
  return (
    <Dashboard.Card className="min-w-100">
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>{title}</Dashboard.Card.Title>
        <p className="text-xl font-bold text-destructive">{score}</p>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <p className="text-xs text-muted-foreground">
          {description}{" "}
          {highlight && (
            <span className="rounded-[4px] bg-orange-400/30 px-2 py-1 text-orange-400">{highlight}</span>
          )}
        </p>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
