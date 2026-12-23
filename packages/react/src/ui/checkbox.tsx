import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { cn } from "@quoin-ui/core";
import { Check, Minus } from "lucide-react";
import type { ComponentProps } from "react";
import { disabledStyle, focusRing } from "./styles";

export type CheckboxProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, "className"> & {
  className?: string;
};

/** Corner radius is capped, so round themes never make it look like a radio button. */
export function Checkbox({ className, indeterminate, ...props }: CheckboxProps) {
  return (
    <BaseCheckbox.Root
      indeterminate={indeterminate}
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-[min(var(--radius-sm),0.3rem)] border border-input bg-card transition-colors",
        "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-invalid:border-destructive",
        focusRing,
        disabledStyle,
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator className="text-primary-foreground">
        {indeterminate ? <Minus className="size-3.5" strokeWidth={3} /> : <Check className="size-3.5" strokeWidth={3} />}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}
