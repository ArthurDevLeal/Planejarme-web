"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SkyShader, SkyText, useSkyGreeting } from "@/components/ui/sky-shader";
import { Children } from "@/types/children";
import { cn } from "@/lib/utils";
import { IconMenu2 } from "@tabler/icons-react";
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
  /** No celular, entra no céu no lugar de `Actions`, para quem resolve as ações de outro jeito. */
  skyContent?: Children;
  Actions?: Children;
}

export function DashboardHeader(props: DashboardHeaderProps) {
  const pathname = usePathname();
  return <DashboardHeaderContent key={pathname} {...props} />;
}

function DashboardHeaderContent({ className, userName, message, Actions, headerTitle, skyContent }: DashboardHeaderProps) {
  const avatarUrl = "https://github.com/shadcn.png";
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const mobileBarRef = useRef<HTMLElement>(null);
  const [sidebarTop, setSidebarTop] = useState(80);

  useEffect(() => {
    const bar = mobileBarRef.current;
    if (!bar) return;
    const observer = new ResizeObserver(() => {
      setSidebarTop(Math.max(16, bar.getBoundingClientRect().bottom + 8));
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);
  const greeting = useSkyGreeting(userName);
  const isGreeting = !headerTitle;

  return (
    <div className={cn("relative grid min-w-0 grid-cols-[minmax(0,1fr)] max-md:px-4 max-md:pt-3 max-md:pb-4 md:gap-y-4", className)}>
    {/* Vem antes de tudo no DOM para ficar atrás sem criar contexto de empilhamento: a gaveta do menu precisa cobrir a página. */}
    <SkyShader className="max-md:absolute max-md:inset-0 md:col-start-1 md:row-start-2">
      <div className="absolute inset-0 bg-[#10308F]/35" />
    </SkyShader>
    <header ref={mobileBarRef} className="relative flex min-w-0 items-center justify-between gap-2 md:hidden">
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
            setSidebarTop(Math.max(16, (mobileBarRef.current?.getBoundingClientRect().bottom ?? 72) + 8));
            setMenuOpen((open) => !open);
          }}
          className="-ml-2.5 grid size-11 place-items-center rounded-full text-white transition-transform active:scale-[0.97]"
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
                transition={{ duration: reduceMotion ? 0 : 0.15 }}
                onClick={() => setMenuOpen(false)}
              />
              <motion.div
                key="menu-panel"
                id={menuId}
                style={{ top: sidebarTop }}
                className="fixed bottom-4 left-4 z-40 w-[min(20rem,calc(100%-2rem))]"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -14, transition: { duration: 0.1, ease: [0.4, 0, 1, 1] } }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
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
      <NotificationsBell className="-mr-2.5 text-white hover:bg-white/15 hover:text-white" />
    </header>
    <div className={cn("relative flex min-w-0 flex-col justify-end max-md:mt-4 md:col-start-1 md:row-start-2 md:px-8 md:py-6", isGreeting ? "md:min-h-52" : "md:min-h-36")}>
      {/* A saudação traz um recado do dia; nas outras telas o subtítulo só apresenta a tela, e no celular fica de fora. */}
      <div className={isGreeting ? undefined : "max-md:[&>p]:hidden"}>
        <SkyText title={headerTitle ?? greeting} message={message} large={isGreeting} />
      </div>
      {skyContent && <div className="mt-3 md:hidden">{skyContent}</div>}
    </div>
    {/* Um nó só: no celular fica no céu e no desktop sobe para a linha acima dele. Duplicar abriria cada diálogo duas vezes. */}
    <div className={cn(
      "relative flex min-w-0 flex-wrap items-center gap-2 max-md:mt-3 md:col-start-1 md:row-start-1 md:justify-end md:px-1 md:py-1.5",
      "max-md:[--primary:#fff] max-md:[--primary-foreground:var(--foreground)] max-md:[--secondary:rgb(255_255_255/0.16)] max-md:[--secondary-foreground:#fff]",
      (skyContent || !Actions) && "max-md:hidden",
    )}>
      {Actions}
      <NotificationsBell className="max-md:hidden" />
      <Avatar className="size-10 max-md:hidden">
        <AvatarImage src={avatarUrl} />
        <AvatarFallback>{userName?.slice(0, 2).toUpperCase() || "NULL"}</AvatarFallback>
      </Avatar>
    </div>
    </div>
  );
}
