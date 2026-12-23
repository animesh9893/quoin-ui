"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "@animesh9893/quoin-core";
import type { ReactNode } from "react";
import { SlidingIndicator } from "./sliding-indicator";
import { focusRing } from "./styles";

export interface SegmentedControlProps<Value extends string> {
  label: string;
  options: ReadonlyArray<{ value: Value; label: ReactNode; ariaLabel?: string }>;
  value: Value;
  onValueChange: (value: Value) => void;
  /** Stretch to the container, with equal segments. */
  fullWidth?: boolean;
  className?: string;
}

/** One choice out of a few, applied immediately. For content panels, use `Tabs`. */
export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  fullWidth,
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
      className={cn(
        "relative inline-flex w-fit rounded-lg bg-foreground/7 p-0.5 shadow-well",
        fullWidth && "flex w-full *:flex-1",
        className,
      )}
    >
      <SlidingIndicator
        target="[data-pressed]"
        value={value}
        className="flex-none! rounded-[calc(var(--radius-lg)-2px)] bg-card shadow-key dark:bg-secondary"
      />
      {options.map((option) => (
        <Toggle
          key={option.value}
          value={option.value}
          aria-label={option.ariaLabel}
          className={cn(
            "z-1 flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[calc(var(--radius-lg)-2px)] px-3 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground data-pressed:text-foreground [&_svg]:size-4",
            focusRing,
          )}
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
