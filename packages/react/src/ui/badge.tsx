import { badgeLabelRecipe, badgeRecipe, cn, type Tone } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";

export function Badge({ tone, className, ...props }: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(badgeRecipe({ tone }), badgeLabelRecipe({ tone }), "inline-flex w-fit self-auto inset-ring inset-ring-current/10 whitespace-nowrap", className)}
      {...props}
    />
  );
}
