import { cn } from "@animesh9893/quoin-core";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export interface BreadcrumbsProps {
  /** Link elements for each ancestor, then plain text for the current page. */
  items: ReadonlyArray<ReactNode>;
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={index}
              aria-current={isLast ? "page" : undefined}
              className={cn("flex items-center gap-1.5", isLast ? "font-medium" : "text-muted-foreground [&_a:hover]:text-foreground")}
            >
              {item}
              {!isLast && <ChevronRight aria-hidden className="size-3.5" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
