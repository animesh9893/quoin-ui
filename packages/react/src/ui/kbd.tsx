import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[min(var(--radius-sm),0.3rem)] bg-card px-1 font-sans text-xs text-muted-foreground shadow-key",
        className,
      )}
      {...props}
    />
  );
}
