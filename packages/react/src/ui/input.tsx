import { Field as BaseField } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import { cn, inputRecipe, type InputVariants } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";
import { disabledStyle } from "./styles";

export const inputStyle = cn(
  "shadow-well outline-none transition-[border-color,outline-color,background-color] duration-200 placeholder:text-muted-foreground hover:border-control",
  "outline-4 outline-transparent focus-visible:border-ring focus-visible:outline-ring/22",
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
