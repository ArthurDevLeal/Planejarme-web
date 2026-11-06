import Link from "next/link";
import { IconAlertCircleFilled, IconAlertTriangleFilled, IconCircleCheckFilled } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import type { RecordType } from "../new-record/config";

export interface Verdict {
  /** ok: está tudo bem. todo: falta atualizar ou fazer algo. alert: nota ou falta em risco. */
  tone: "ok" | "todo" | "alert";
  title: string;
  description: string;
  action?: { label: string; href: string } | { label: string; record: RecordType };
}

const tones = {
  ok: { Icon: IconCircleCheckFilled, className: "text-affirmative" },
  todo: { Icon: IconAlertTriangleFilled, className: "text-[#9A5300]" },
  alert: { Icon: IconAlertCircleFilled, className: "text-destructive" },
};

export function VerdictLine({ verdict, onRecord }: { verdict: Verdict; onRecord?: (record: RecordType) => void }) {
  const { Icon, className } = tones[verdict.tone];
  const { action } = verdict;
  return (
    <div className="flex min-w-0 flex-col gap-3 @lg/card:flex-row @lg/card:items-center @lg/card:justify-between">
      <div className="flex min-w-0 gap-2.5">
        <Icon aria-hidden="true" className={`mt-0.5 size-6 shrink-0 ${className}`} />
        <div className="min-w-0">
          <p className="text-xl font-bold leading-7 tracking-tight">{verdict.title}</p>
          {verdict.description && <p className="text-sm text-muted-foreground">{verdict.description}</p>}
        </div>
      </div>
      {action && ("href" in action ? (
        <Button variant="outline" nativeButton={false} className="h-11 px-4" render={<Link href={action.href} />}>{action.label}</Button>
      ) : (
        <Button variant="outline" className="h-11 px-4" onClick={() => onRecord?.(action.record)}>{action.label}</Button>
      ))}
    </div>
  );
}
