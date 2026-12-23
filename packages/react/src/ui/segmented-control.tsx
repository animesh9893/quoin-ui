"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "@quoin-ui/core";
import type { ReactNode } from "react";
import { focusRing } from "./styles";

export interface SegmentedControlProps<Value extends string> {
  label: string;
  options: ReadonlyArray<{ value: Value; label: ReactNode; ariaLabel?: string }>;
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
}

/** One choice out of a few, applied immediately. For content panels, use `Tabs`. */
export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: SegmentedControlProps<Value>) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        const [picked] = next;
        if (picked) onValueChange(picked as Value);
      }}
      className={cn("inline-flex w-fit gap-0.5 rounded-lg bg-secondary p-0.5", className)}
    >
      {options.map((option) => (
        <Toggle
          key={option.value}
          value={option.value}
          aria-label={option.ariaLabel}
          className={cn(
            "flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-pressed:bg-card data-pressed:text-foreground data-pressed:shadow-raised [&_svg]:size-4",
            focusRing,
          )}
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
