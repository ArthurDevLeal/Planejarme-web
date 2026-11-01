"use client";

import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { IconChevronDown } from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

type IconComponent = React.ComponentType<{
  size?: number | string;
  strokeWidth?: number;
  className?: string;
}>;

// ---------------------------------------------------------------------------
// Context — tracks which groups are expanded. Lives on Root so state
// survives even if Group unmounts/remounts (e.g. filtered nav items).
// ---------------------------------------------------------------------------

interface SidebarContextValue {
  openGroups: Set<string>;
  toggleGroup: (id: string) => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

function useSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("Sidebar.* must be rendered inside <Sidebar.Root>");
  return ctx;
}

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

interface SidebarRootProps extends React.ComponentPropsWithoutRef<"aside"> {
  defaultOpenGroups?: string[];
}

function SidebarRoot({ defaultOpenGroups = [], className, children, ...props }: SidebarRootProps) {
  const [openGroups, setOpenGroups] = React.useState(() => new Set(defaultOpenGroups));

  const toggleGroup = React.useCallback((id: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return (
    <SidebarContext.Provider value={{ openGroups, toggleGroup }}>
      <aside
        className={cn(
          "flex h-full min-h-0 w-full max-w-64 shrink-0 flex-col justify-between",
          className,
        )}
        {...props}
      >
        {children}
      </aside>
    </SidebarContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function SidebarHeader({ className, children, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div className={cn("shrink-0", className)} {...props}>
      {children ?? <Logo size="sm" variant="compact" />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------------

function SidebarBody({ className, children, ...props }: React.ComponentPropsWithoutRef<"nav">) {
  const scrollRef = React.useRef<HTMLElement>(null);
  const [canScrollDown, setCanScrollDown] = React.useState(false);

  const checkScroll = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const hasMore = el.scrollHeight - el.scrollTop - el.clientHeight > 1;
    setCanScrollDown(hasMore);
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
    <div className="relative min-h-0 flex-1">
      <nav
        ref={scrollRef}
        onScroll={checkScroll}
        className={cn(
          "scrollbar-none flex h-full flex-col gap-1 overflow-y-auto overscroll-contain",
          className,
        )}
        {...props}
      >
        {children}
      </nav>

      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-background to-background/30 transition-opacity duration-200 hidden sm:block",
          canScrollDown ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Group (accordion section)
// ---------------------------------------------------------------------------

interface SidebarGroupProps {
  id: string;
  label: string;
  icon: IconComponent;
  children: React.ReactNode;
}

function SidebarGroup({ id, label, icon: Icon, children }: SidebarGroupProps) {
  const { openGroups, toggleGroup } = useSidebar();
  const open = openGroups.has(id);

  return (
    <div className="flex flex-col py-1">
      <button
        type="button"
        onClick={() => toggleGroup(id)}
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between min-h-11 rounded-lg px-2 py-2",
          "text-sm font-medium text-sidebar-foreground",
          "transition-colors hover:bg-sidebar-accent/30 hover:text-sidebar-foreground",
        )}
      >
        <span className="flex items-center gap-2.5">
          <Icon size={17} strokeWidth={1.75} className="text-muted-foreground" />
          {label}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="text-muted-foreground"
        >
          <IconChevronDown size={15} strokeWidth={2} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <ul className="flex flex-col gap-0.5 py-1 pl-[2.1rem]">{children}</ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Item
// ---------------------------------------------------------------------------

interface SidebarItemProps extends React.ComponentPropsWithoutRef<typeof Link> {
  badgeIcon?: IconComponent;
}

function SidebarItem({ href, className, children, badgeIcon: BadgeIcon, ...props }: SidebarItemProps) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <li className="list-none">
      <Link
        href={href}
        className={cn(
          "flex items-center justify-between gap-2 min-h-11 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
          active
            ? "text-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent/30 hover:text-sidebar-foreground",
          className,
        )}
        {...props}
      >
        <span>{children}</span>
        {BadgeIcon && <BadgeIcon size={14} strokeWidth={1.75} className="text-muted-foreground" />}
      </Link>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

function SidebarFooter({ className, children, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-0.5 px-2 pt-4",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface SidebarFooterItemProps extends React.ComponentPropsWithoutRef<"button"> {
  icon: IconComponent;
  variant?: "default" | "danger";
}

function SidebarFooterItem({
  icon: Icon,
  variant = "default",
  className,
  children,
  ...props
}: SidebarFooterItemProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2.5 min-h-11 rounded-lg px-2 py-2 text-sm font-medium transition-colors",
        variant === "danger"
          ? "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
        className,
      )}
      {...props}
    >
      <Icon size={17} strokeWidth={1.75} />
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Export compound
// ---------------------------------------------------------------------------

export const Sidebar = {
  Root: SidebarRoot,
  Header: SidebarHeader,
  Body: SidebarBody,
  Group: SidebarGroup,
  Item: SidebarItem,
  Footer: SidebarFooter,
  FooterItem: SidebarFooterItem,
};
