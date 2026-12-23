import { Field as BaseField } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import { cn, inputRecipe, type InputVariants } from "@quoin-ui/core";
import type { ComponentProps } from "react";
import { disabledStyle } from "./styles";

export const inputStyle = cn(
  "outline-none transition-colors placeholder:text-muted-foreground",
  "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25",
  "data-invalid:border-destructive aria-invalid:border-destructive",
  disabledStyle,
);

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  size?: InputVariants["size"];
}

export function Input({ size, className, ...props }: InputProps) {
  return <BaseInput className={cn(inputRecipe({ size }), inputStyle, className)} {...props} />;
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return (
    <BaseField.Control
      render={<textarea rows={rows} {...props} />}
      className={cn(inputRecipe(), inputStyle, "h-auto min-h-20 resize-y py-2", className)}
    />
  );
}
