"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SkyBanner, SkyGreeting } from "@/components/ui/sky-shader";
import { Children } from "@/types/children";
import { cn } from "@/lib/utils";
import { IconChevronDown, IconMenu2 } from "@tabler/icons-react";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { NotificationsBell } from "@/components/dashboard/notifications-bell";
import { SmoothBox } from "@/components/ui/smooth-box";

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
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const mobileTitleRef = useRef<HTMLDivElement>(null);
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
  const today = (
    <span className="first-letter:uppercase inline-block" suppressHydrationWarning>
      {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
    </span>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
    <header className={cn("flex min-w-0 flex-wrap items-start justify-between gap-2 md:items-center md:gap-5 md:px-1 md:py-1.5", className)}>
      <div
        className="shrink-0 md:hidden"
        onKeyDown={(event) => {
          if (event.key === "Escape" && menuOpen) {
            setMenuOpen(false);
            menuButtonRef.current?.focus();
          }
        }}
      >
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => {
            setSidebarTop(Math.max(16, (mobileTitleRef.current?.getBoundingClientRect().bottom ?? 72) + 8));
            setMenuOpen((open) => !open);
          }}
          className="grid size-11 place-items-center rounded-full bg-card shadow-[0_1px_2px_rgb(20_40_100/0.06)] transition-transform active:scale-[0.97]"
        >
          <IconMenu2 className="size-5" stroke={1.6} aria-hidden />
        </button>
        <AnimatePresence>
          {menuOpen && (
            <>
              <motion.div
                key="menu-backdrop"
                aria-hidden="true"
                className="fixed inset-0 z-30 bg-foreground/15"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
                onClick={() => setMenuOpen(false)}
              />
              <motion.div
                key="menu-panel"
                id={menuId}
                style={{ top: sidebarTop, transformOrigin: "top left" }}
                className="fixed bottom-4 left-4 z-40 w-[min(20rem,calc(100%-2rem))]"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -16, scale: 0.98, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }}
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest("a")) setMenuOpen(false);
                }}
              >
                <SmoothBox data-drawer="" radius={30} lift fill="var(--card)" className="h-full" boxClassName="h-full" innerClassName="px-3 py-5">
                  <DashboardSidebar />
                </SmoothBox>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
      <div ref={mobileTitleRef} className="min-w-0 flex-1 md:hidden">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((open) => !open)}
          aria-label="Mostrar ações da página"
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-2xl px-2 text-left text-sm font-medium text-muted-foreground [overflow-wrap:anywhere]"
        >
          <span className="min-w-0 truncate">{today}</span>
          <IconChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out-expo", expanded && "rotate-180")} aria-hidden />
        </button>
      </div>
      <p className="hidden min-w-0 flex-[1_1_20rem] text-sm text-muted-foreground md:block">{today}</p>

      <div
        id={panelId}
        className={cn("min-w-0 max-w-full basis-full flex-col gap-3 rounded-3xl bg-card p-4 md:flex md:basis-auto md:rounded-none md:bg-transparent md:p-0", expanded ? "flex animate-content-enter md:animate-none" : "hidden")}
      >
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {Actions}
          <NotificationsBell />
          <Avatar className="size-10">
            <AvatarImage src={avatarUrl} />
            <AvatarFallback>{userName?.slice(0, 2).toUpperCase() || "NULL"}</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
    {headerTitle ? <SkyBanner title={headerTitle} message={message} /> : <SkyGreeting name={userName} message={message} />}
    </div>
  );
}
