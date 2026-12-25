import { cardRecipe, cn } from "@animesh9893/quoin-core";
import type { ComponentProps, ReactNode } from "react";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(cardRecipe(), "border-0 text-card-foreground shadow-card", className)} {...props} />;
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1 p-5 pb-0", className)} {...props} />;
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("text-base font-semibold", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("p-5", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex items-center gap-2 p-5 pt-0", className)} {...props} />;
}

export interface PanelProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  actions?: ReactNode;
  /** For a table or list that brings its own padding. */
  flush?: boolean;
}

/** A card with a title row, a rule under it, and its content. */
export function Panel({ title, actions, flush, className, children, ...props }: PanelProps) {
  return (
    <Card className={cn("min-w-0 overflow-hidden", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className={cn("min-w-0", !flush && "p-5")}>{children}</div>
    </Card>
  );
}
