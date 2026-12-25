import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps, ReactNode } from "react";

export interface DescriptionListProps extends ComponentProps<"dl"> {
  items: ReadonlyArray<{ label: string; value: ReactNode }>;
}

/** Labelled facts about one thing, in as many columns as fit. */
export function DescriptionList({ items, className, ...props }: DescriptionListProps) {
  return (
    <dl className={cn("grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-x-6 gap-y-3", className)} {...props}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="text-sm break-words">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
