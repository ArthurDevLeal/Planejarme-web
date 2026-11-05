"use client";

import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

type IconComponent = React.ComponentType<{
  size?: number | string;
  strokeWidth?: number;
  className?: string;
}>;

const ROW = "flex w-full items-center gap-2.5 min-h-9 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors max-md:min-h-11";

function SidebarRoot({ className, children, ...props }: React.ComponentPropsWithoutRef<"aside">) {
  const layoutId = React.useId();

  return (
    <aside className={cn("flex h-full min-h-0 w-full shrink-0 flex-col", className)} {...props}>
      {/* Scopes the active-item layoutId so the desktop and mobile sidebars don't share it. */}
      <LayoutGroup id={layoutId}>{children}</LayoutGroup>
    </aside>
  );
}

function SidebarHeader({ className, children, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div className={cn("shrink-0 px-3 pb-5", className)} {...props}>
      {children ?? <Logo size="sm" variant="compact" />}
    </div>
  );
}

function SidebarBody({ className, children, ...props }: React.ComponentPropsWithoutRef<"nav">) {
  const scrollRef = React.useRef<HTMLElement>(null);
  const [canScrollDown, setCanScrollDown] = React.useState(false);

  const checkScroll = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 1);
  }, []);

  React.useEffect(() => {
    checkScroll();

    const el = scrollRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(checkScroll);
    resizeObserver.observe(el);

    return () => resizeObserver.disconnect();
  }, [checkScroll, children]);

  return (
    <nav
      ref={scrollRef}
      onScroll={checkScroll}
      aria-label="Principal"
      className={cn(
        "scrollbar-none flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain",
        // Fades the overflow edge without painting a color, so it works over the sky.
        canScrollDown && "mask-b-from-[calc(100%-1.5rem)]",
        className,
      )}
      {...props}
    >
      {children}
    </nav>
  );
}

function SidebarGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p aria-hidden="true" className="px-3 text-xs text-muted-foreground">
        {label}
      </p>
      <ul aria-label={label} className="flex flex-col gap-0.5">
        {children}
      </ul>
    </div>
  );
}

interface SidebarItemProps extends React.ComponentPropsWithoutRef<typeof Link> {
  icon: IconComponent;
}

function SidebarItem({ href, className, children, icon: Icon, ...props }: SidebarItemProps) {
  const active = usePathname() === href;
  const reduceMotion = useReducedMotion();

  return (
    <li className="list-none">
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          ROW,
          "relative isolate",
          active ? "text-foreground" : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
          className,
        )}
        {...props}
      >
        {active && (
          // Shared layoutId makes the highlight glide between items on navigation.
          // White on the sky; in the white mobile drawer it needs a tint to show.
          <motion.span
            layoutId="sidebar-active-item"
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-xl bg-card shadow-[0_1px_2px_rgb(20_40_100/0.06)] in-data-drawer:bg-accent in-data-drawer:shadow-none"
            transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
          />
        )}
        <Icon aria-hidden size={18} strokeWidth={1.6} className={cn("shrink-0", active && "text-primary")} />
        <span className="min-w-0 truncate">{children}</span>
      </Link>
    </li>
  );
}

function SidebarFooter({ className, children, ...props }: React.ComponentPropsWithoutRef<"ul">) {
  return (
    <ul className={cn("mt-3 flex shrink-0 flex-col gap-0.5 border-t border-foreground/[0.06] pt-3", className)} {...props}>
      {children}
    </ul>
  );
}

interface SidebarActionProps extends React.ComponentPropsWithoutRef<"button"> {
  icon: IconComponent;
}

function SidebarAction({ icon: Icon, className, children, ...props }: SidebarActionProps) {
  return (
    <li className="list-none">
      <button
        type="button"
        className={cn(ROW, "text-muted-foreground hover:bg-destructive/10 hover:text-destructive", className)}
        {...props}
      >
        <Icon aria-hidden size={18} strokeWidth={1.6} className="shrink-0" />
        {children}
      </button>
    </li>
  );
}

export const Sidebar = {
  Root: SidebarRoot,
  Header: SidebarHeader,
  Body: SidebarBody,
  Group: SidebarGroup,
  Item: SidebarItem,
  Footer: SidebarFooter,
  Action: SidebarAction,
};
