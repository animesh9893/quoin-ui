import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";
import { focusRing } from "./styles";

export const Tabs = BaseTabs.Root;

type WithClass<T> = Omit<T, "className"> & { className?: string };

export function TabsList({ className, children, ...props }: WithClass<ComponentProps<typeof BaseTabs.List>>) {
  return (
    <BaseTabs.List
      className={cn("relative flex gap-1 overflow-x-auto overflow-y-hidden border-b border-border", className)}
      {...props}
    >
      {children}
      <BaseTabs.Indicator className="absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) rounded-full bg-signal transition-[translate,width] duration-450 ease-spring" />
    </BaseTabs.List>
  );
}

export function TabsTab({ className, ...props }: WithClass<ComponentProps<typeof BaseTabs.Tab>>) {
  return (
    <BaseTabs.Tab
      className={cn(
        "h-10 cursor-pointer whitespace-nowrap rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-active:text-foreground data-disabled:opacity-50",
        focusRing,
        "focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}

export function TabsPanel({ className, ...props }: WithClass<ComponentProps<typeof BaseTabs.Panel>>) {
  return <BaseTabs.Panel className={cn("pt-4", focusRing, className)} {...props} />;
}
