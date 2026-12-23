import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { cn } from "@animesh9893/quoin-core";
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
        "flex size-5 shrink-0 items-center justify-center rounded-[min(var(--radius-sm),0.3rem)] border border-control bg-card shadow-well transition-[background-color,border-color,scale] duration-200 active:scale-90",
        "group data-checked:border-signal data-checked:bg-signal data-indeterminate:border-signal data-indeterminate:bg-signal data-invalid:border-destructive",
        focusRing,
        disabledStyle,
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator keepMounted className="text-signal-foreground">
        {/* The tick draws itself, so it has to stay mounted. */}
        <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-none stroke-current stroke-[2.25]">
          <path
            d={indeterminate ? "M4 8h8" : "M3.5 8.5 6.5 11.5 12.5 5"}
            pathLength={1}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 2"
            className="opacity-0 transition-[stroke-dashoffset] duration-300 ease-settle [stroke-dashoffset:1] group-data-checked:opacity-100 group-data-checked:[stroke-dashoffset:0] group-data-indeterminate:opacity-100 group-data-indeterminate:[stroke-dashoffset:0]"
          />
        </svg>
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}
