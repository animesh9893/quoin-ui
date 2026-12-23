import { cn, textRecipe, type TextVariants } from "@animesh9893/quoin-core";
import { Text as RNText, type TextProps as RNTextProps } from "react-native";

export interface TextProps extends RNTextProps, TextVariants {}

const headings = new Set(["display", "title", "heading"]);

export function Text({ variant, muted, className, ...props }: TextProps) {
  return (
    <RNText
      accessibilityRole={variant && headings.has(variant) ? "header" : undefined}
      className={cn(textRecipe({ variant, muted }), className)}
      {...props}
    />
  );
}
