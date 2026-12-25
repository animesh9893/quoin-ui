import { cn } from "@animesh9893/quoin-core";
import type { ReactNode } from "react";

export interface TabBarItem {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  /** Something waiting there, such as a cart or unread count. */
  count?: number;
}

export interface TabBarProps {
  /** At most five. */
  items: ReadonlyArray<TabBarItem>;
  activeId: string;
  /** Intercept navigation for client-side routers. */
  onNavigate?: (item: TabBarItem) => void;
  className?: string;
}

/** A phone's main navigation, stuck to the bottom. Put it last in the page. */
export function TabBar({ items, activeId, onNavigate, className }: TabBarProps) {
  return (
    <nav
      aria-label="Main"
      className={cn("sticky bottom-0 z-20 flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)]", className)}
    >
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          aria-current={item.id === activeId ? "page" : undefined}
          onClick={(event) => {
            if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            onNavigate(item);
          }}
          className={cn(
            "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_svg]:size-5",
            item.id === activeId && "text-foreground [&_svg]:text-signal",
          )}
        >
          <span className="relative">
            {item.icon}
            {!!item.count && (
              <span className="absolute -top-1.5 left-3 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] leading-4 text-primary-foreground tabular-nums">
                {item.count > 99 ? "99+" : item.count}
              </span>
            )}
          </span>
          <span className="max-w-full truncate px-1">{item.label}</span>
        </a>
      ))}
    </nav>
  );
}
