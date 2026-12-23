import { cn, textRecipe, type TextVariants } from "@animesh9893/quoin-core";
import type { ComponentProps, ElementType, Ref } from "react";

export interface TextProps extends Omit<ComponentProps<"p">, "ref">, TextVariants {
  /** The element to render. Pick it for document structure, `variant` for looks. */
  as?: ElementType;
  // The element depends on `as`, so callers bring their own element type.
  ref?: Ref<any>;
}

export function Text({ as: Tag = "p", variant, muted, className, ...props }: TextProps) {
  return <Tag className={cn(textRecipe({ variant, muted }), className)} {...props} />;
}
