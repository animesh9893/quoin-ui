"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "@quoin-ui/core";

export interface SliderProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** Turn the number into text, such as `(v) => `${v} px``. */
  formatValue?: (value: number) => string;
  className?: string;
}

export function Slider({ label, value, onValueChange, min, max, step, disabled, formatValue, className }: SliderProps) {
  return (
    <BaseSlider.Root
      value={value}
      onValueChange={(next) => onValueChange(Array.isArray(next) ? next[0] : (next as number))}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className={cn("flex flex-col gap-1 data-disabled:opacity-50", className)}
    >
      <div className="flex justify-between text-sm">
        <BaseSlider.Label className="font-medium">{label}</BaseSlider.Label>
        <span className="tabular-nums text-muted-foreground">{formatValue ? formatValue(value) : value}</span>
      </div>
      <BaseSlider.Control className="flex h-6 cursor-pointer touch-none items-center">
        <BaseSlider.Track className="h-1.5 w-full rounded-full bg-secondary">
          <BaseSlider.Indicator className="rounded-full bg-primary" />
          <BaseSlider.Thumb className="size-5 rounded-full border-2 border-primary bg-card shadow-raised has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring" />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
