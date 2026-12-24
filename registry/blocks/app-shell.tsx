"use client";

import { cn } from "@animesh9893/quoin-core";
import { Button, Dialog, DialogContent, DialogTrigger, SlidingIndicator } from "@animesh9893/quoin-react";
import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  badge?: ReactNode;
}

export interface AppShellProps {
  brand: ReactNode;
  nav: ReadonlyArray<NavItem>;
  activeId: string;
  /** Intercept navigation for client-side routers. */
  onNavigate?: (item: NavItem) => void;
  /** Bottom of the sidebar, such as the account menu. */
  sidebarFooter?: ReactNode;
  /** Left side of the top bar, such as breadcrumbs. */
  header?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

function NavList({ nav, activeId, onNavigate }: Pick<AppShellProps, "nav" | "activeId" | "onNavigate">) {
  return (
    <nav aria-label="Main" className="relative flex flex-col gap-0.5">
      <SlidingIndicator target="[aria-current=page]" value={activeId} className="rounded-lg bg-card shadow-key" />
      {nav.map((item) => (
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
            "z-1 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-4",
            item.id === activeId && "text-foreground [&>svg]:text-signal",
          )}
        >
          {item.icon}
          <span className="flex-1">{item.label}</span>
          {item.badge}
        </a>
      ))}
    </nav>
  );
}

export function AppShell({
  brand,
  nav,
  activeId,
  onNavigate,
  sidebarFooter,
  header,
  actions,
  children,
}: AppShellProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-full bg-background text-foreground">
      <aside className="sticky top-0 flex max-h-dvh w-60 shrink-0 flex-col gap-4 overflow-y-auto border-r border-border p-3 max-md:hidden">
        <div className="px-2.5 pt-2">{brand}</div>
        <NavList nav={nav} activeId={activeId} onNavigate={onNavigate} />
        <div className="mt-auto">{sidebarFooter}</div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border px-4 md:px-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label="Open navigation" className="md:hidden" />}
            >
              <Menu />
            </DialogTrigger>
            <DialogContent side="left" title={brand}>
              <NavList
                nav={nav}
                activeId={activeId}
                onNavigate={(item) => {
                  setOpen(false);
                  if (onNavigate) onNavigate(item);
                  else window.location.assign(item.href);
                }}
              />
            </DialogContent>
          </Dialog>
          <div className="min-w-0 flex-1">{header}</div>
          {actions}
        </header>
        {/* With an `ActionBar` inside, the content fills the height so the bar reaches the bottom of a phone. */}
        <main className="@container flex-1 p-(--page-x) [--page-x:1rem] has-data-[slot=action-bar]:flex has-data-[slot=action-bar]:flex-col max-md:has-data-[slot=action-bar]:pb-0 md:[--page-x:1.5rem]">{children}</main>
      </div>
    </div>
  );
}
