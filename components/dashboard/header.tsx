"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Children } from "@/types/children";
import { cn } from "@/lib/utils";
import { IconBellRingingFilled, IconChevronDown, IconMenu2 } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

interface DashboardHeaderProps {
  className?: string;
  userName?: string;
  message?: string;
  headerTitle?: string;
  Actions?: Children;
}

export function DashboardHeader(props: DashboardHeaderProps) {
  const pathname = usePathname();
  return <DashboardHeaderContent key={pathname} {...props} />;
}

function DashboardHeaderContent({ className, userName, message, Actions, headerTitle }: DashboardHeaderProps) {
  const avatarUrl = "https://github.com/shadcn.png";
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
  const mobileTitleRef = useRef<HTMLHeadingElement>(null);
  const [sidebarTop, setSidebarTop] = useState(80);

  useEffect(() => {
    const titleElement = mobileTitleRef.current;
    if (!titleElement) return;
    const observer = new ResizeObserver(() => {
      setSidebarTop(Math.max(16, titleElement.getBoundingClientRect().bottom + 8));
    });
    observer.observe(titleElement);
    return () => observer.disconnect();
  }, []);
  const title = (
    <>
      {userName && <>Olá <span className="text-primary">{userName}</span>, bem vindo de volta!</>}
      {headerTitle && <span className={userName ? "block" : undefined}>{headerTitle}</span>}
    </>
  );

  return (
    <div className={cn("flex min-w-0 flex-wrap items-start justify-between gap-3 md:items-center md:gap-5 md:rounded-3xl md:bg-card md:px-6 md:py-6 xl:px-8", className)}>
      <details
        className="shrink-0 md:hidden"
        onToggle={(event) => {
          if (event.currentTarget.open) {
            setSidebarTop(Math.max(16, (mobileTitleRef.current?.getBoundingClientRect().bottom ?? 72) + 8));
          }
        }}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) event.currentTarget.open = false;
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-full bg-card px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          <IconMenu2 className="size-5" aria-hidden /> Menu
        </summary>
        <div style={{ top: sidebarTop }} className="fixed bottom-4 left-4 z-40 w-[min(20rem,calc(100%-2rem))] rounded-3xl bg-card p-4 shadow-xl">
          <DashboardSidebar />
        </div>
      </details>
      <h2 ref={mobileTitleRef} className="min-w-0 flex-1 md:hidden">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((open) => !open)}
          className="flex min-h-12 w-full items-center justify-between gap-2 rounded-3xl bg-card px-4 py-3 text-left text-base font-semibold [overflow-wrap:anywhere]"
        >
          <span className="min-w-0">{title}</span>
          <IconChevronDown className={cn("size-5 shrink-0", expanded && "rotate-180")} aria-hidden />
        </button>
      </h2>
      <div className="hidden min-w-0 flex-[1_1_20rem] flex-col [overflow-wrap:anywhere] md:flex">
        {userName && (
          <h2 className="text-xl sm:text-2xl font-semibold">
            Olá <span className="text-primary">{userName}</span>, bem vindo de volta!
          </h2>
        )}
        {headerTitle && <h2 className="text-xl sm:text-2xl font-semibold">{headerTitle}</h2>}
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>

      <div
        id={panelId}
        className={cn("min-w-0 max-w-full basis-full flex-col gap-3 rounded-3xl bg-card p-4 md:flex md:basis-auto md:rounded-none md:bg-transparent md:p-0", expanded ? "flex" : "hidden")}
      >
        {message && <p className="text-sm text-muted-foreground md:hidden">{message}</p>}
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {Actions}
          <Button size="icon-lg" className="size-12" aria-label="Notificações">
            <IconBellRingingFilled />
          </Button>
          <Avatar className="size-12">
            <AvatarImage src={avatarUrl} />
            <AvatarFallback>{userName?.slice(0, 2).toUpperCase() || "NULL"}</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </div>
  );
}
