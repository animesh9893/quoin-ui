import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps, ReactNode } from "react";

export interface PageHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  /** One line under the title. */
  description?: ReactNode;
  /** Buttons for the whole page. */
  actions?: ReactNode;
}

/** The top of a page: its `h1`, a line about it, and its actions. */
export function PageHeader({ title, description, actions, className, ...props }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-3", className)} {...props}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** A titled part of a page, set apart by space instead of a box. */
export function Section({ title, description, actions, className, children, ...props }: PageHeaderProps) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
