import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";

/** Size it to match the content it stands in for, so nothing jumps on load. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden className={cn("h-4 animate-shimmer rounded-md bg-secondary bg-linear-100 from-transparent from-35% via-foreground/6 via-50% to-transparent to-65% bg-size-[200%_100%]", className)} {...props} />;
}
