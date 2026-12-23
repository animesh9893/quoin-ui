import { cn } from "@quoin-ui/core";
import type { ComponentProps } from "react";

/** Size it to match the content it stands in for, so nothing jumps on load. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden className={cn("h-4 animate-pulse rounded-md bg-secondary", className)} {...props} />;
}
