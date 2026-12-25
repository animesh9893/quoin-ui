"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "@animesh9893/quoin-core";
import { useId, type ReactNode } from "react";
import { disabledStyle, focusRing } from "./styles";

export interface RadioOption<Value extends string> {
  value: Value;
  label: ReactNode;
  description?: ReactNode;
  /** A picture of the choice, for options worth telling apart at a glance. */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<Value extends string> {
  /** Accessible name for the group. */
  label: string;
  options: ReadonlyArray<RadioOption<Value>>;
  value?: Value;
  defaultValue?: Value;
  onValueChange?: (value: Value) => void;
  name?: string;
  disabled?: boolean;
  /** `card` gives each option a bordered, fully clickable surface. */
  appearance?: "plain" | "card";
  className?: string;
}

export function RadioGroup<Value extends string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  disabled,
  appearance = "plain",
  className,
}: RadioGroupProps<Value>) {
  const id = useId();
  return (
    <BaseRadioGroup
      aria-label={label}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as Value)}
      name={name}
      disabled={disabled}
      className={cn("flex flex-col gap-3", className)}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "flex cursor-pointer items-start gap-3 has-data-disabled:cursor-default has-data-disabled:opacity-50",
            appearance === "card" &&
              "rounded-lg bg-card p-4 shadow-key outline-2 -outline-offset-1 outline-transparent transition-[background-color,outline-color] duration-200 hover:bg-accent/60 has-data-checked:bg-card has-data-checked:outline-signal",
          )}
        >
          <Radio.Root
            value={option.value}
            disabled={option.disabled}
            aria-labelledby={`${id}-${option.value}`}
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-full border border-control bg-card shadow-well transition-colors duration-200 data-checked:border-signal data-checked:bg-signal",
              focusRing,
              disabledStyle,
            )}
          >
            <Radio.Indicator
              keepMounted
              className="size-2 rounded-full bg-signal-foreground transition-[scale] duration-400 ease-spring data-unchecked:scale-0"
            />
          </Radio.Root>
          {option.icon && (
            <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4.5">
              {option.icon}
            </span>
          )}
          <span className="flex flex-col gap-0.5">
            <span id={`${id}-${option.value}`} className="text-sm font-medium">
              {option.label}
            </span>
            {option.description && <span className="text-sm text-muted-foreground">{option.description}</span>}
          </span>
        </label>
      ))}
    </BaseRadioGroup>
  );
}
