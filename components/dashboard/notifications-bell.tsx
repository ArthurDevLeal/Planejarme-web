"use client";

import { notificationsApi } from "@/api/resources";
import { invalidateResource } from "@/api/invalidate";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { useMarkAllNotificationsAsRead, useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";
import { IconAlertTriangle, IconBell, IconCalendarDue, IconCalendarX, IconChecklist, IconFlag } from "@tabler/icons-react";

// Avisos de risco (RISK_GRADE, RISK_ABSENCE, FINAL_EXAM) ganham ícone próprio; o resto segue como antes.
const NOTIFICATION_ICON: Record<string, typeof IconBell> = {
  EXAM_SOON: IconCalendarDue,
  RISK_GRADE: IconAlertTriangle,
  RISK_ABSENCE: IconCalendarX,
  FINAL_EXAM: IconFlag,
};
import { useSWRConfig } from "swr";

const relative = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

function timeAgo(iso: string) {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60_000);
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, "hour");
  return relative.format(Math.round(hours / 24), "day");
}

export function NotificationsBell({ className }: { className?: string }) {
  const { notifications = [] } = useNotifications("me");
  const { markAllAsRead, isMarkingAllAsRead } = useMarkAllNotificationsAsRead("me");
  const { mutate } = useSWRConfig();
  const unread = notifications.filter((item) => !item.read).length;
  const latest = notifications.slice(0, 8);

  async function markOne(id: string) {
    await notificationsApi.markAsRead(id).catch(() => undefined);
    await invalidateResource("notifications", mutate);
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            size="icon-lg"
            variant="ghost"
            className={cn("relative size-11 text-muted-foreground md:size-10", className)}
            aria-label={unread > 0 ? `Notificações, ${unread} não lidas` : "Notificações"}
          />
        }
      >
        <IconBell className="size-5" stroke={1.6} />
        {unread > 0 && <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-primary" />}
      </PopoverTrigger>

      <PopoverContent>
        <div className="mb-3 flex items-center justify-between gap-3">
          <PopoverTitle>Notificações</PopoverTitle>
          {unread > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isMarkingAllAsRead}
              onClick={() => void markAllAsRead()}
            >
              Marcar todas como lidas
            </Button>
          )}
        </div>

        {latest.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Nada por aqui. Avisamos quando uma prova ou tarefa estiver chegando, ou quando uma disciplina pedir atenção.
          </p>
        ) : (
          <ul className="-mx-2 flex max-h-96 flex-col overflow-y-auto">
            {latest.map((item) => {
              const Icon = NOTIFICATION_ICON[item.type] ?? IconChecklist;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={item.read}
                    onClick={() => void markOne(item.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors enabled:hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
                      item.read && "opacity-60",
                    )}
                    aria-label={item.read ? undefined : `${item.title}. ${item.message} Marcar como lida`}
                  >
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                        {item.title}
                        {!item.read && <span className="size-2 rounded-full bg-primary" aria-hidden />}
                      </span>
                      <span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{item.message}</span>
                      <span className="text-[11px] text-muted-foreground">{timeAgo(item.createdAt)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
