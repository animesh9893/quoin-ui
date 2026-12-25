import { badgeLabelRecipe, badgeRecipe, cn, type Tone } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";

export function Badge({
  tone,
  dot = false,
  className,
  children,
  ...props
}: ComponentProps<"span"> & {
  tone?: Tone;
  /** A leading dot, for a live state such as "Running". */
  dot?: boolean;
}) {
  return (
    <span
      className={cn(badgeRecipe({ tone }), badgeLabelRecipe({ tone }), "inline-flex w-fit self-auto inset-ring inset-ring-current/10 whitespace-nowrap", className)}
      {...props}
    >
      {dot && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />}
      {children}
    </span>
  );
}
