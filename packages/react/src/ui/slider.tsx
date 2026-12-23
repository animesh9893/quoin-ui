"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "@animesh9893/quoin-core";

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
        <BaseSlider.Track className="h-1.5 w-full rounded-full bg-secondary shadow-well">
          <BaseSlider.Indicator className="rounded-full bg-signal" />
          <BaseSlider.Thumb className="size-5 rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_2px_5px_rgb(0_0_0/0.28)] transition-[scale] duration-300 ease-spring hover:scale-110 data-dragging:scale-125 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring" />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
