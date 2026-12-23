"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { cn, inputRecipe, type InputVariants } from "@animesh9893/quoin-core";
import { Check, ChevronsUpDown } from "lucide-react";
import { inputStyle } from "./input";
import { optionStyle, popupStyle } from "./styles";

export interface SelectOption<Value extends string> {
  value: Value;
  label: string;
  disabled?: boolean;
}

export interface SelectProps<Value extends string> {
  options: ReadonlyArray<SelectOption<Value>>;
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value) => void;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  size?: InputVariants["size"];
  className?: string;
  /** Only needed outside a `Field`. */
  "aria-label"?: string;
}

export function Select<Value extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  name,
  disabled,
  required,
  size,
  className,
  "aria-label": ariaLabel,
}: SelectProps<Value>) {
  return (
    <BaseSelect.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => next !== null && onValueChange?.(next as Value)}
      name={name}
      disabled={disabled}
      required={required}
    >
      <BaseSelect.Trigger
        aria-label={ariaLabel}
        className={cn(
          inputRecipe({ size }),
          inputStyle,
          "flex cursor-pointer select-none items-center justify-between gap-2 border-0 text-left shadow-key hover:bg-accent data-invalid:outline-2 data-invalid:outline-destructive",
          className,
        )}
      >
        <BaseSelect.Value placeholder={placeholder} className="truncate data-placeholder:text-muted-foreground" />
        <BaseSelect.Icon className="text-muted-foreground">
          <ChevronsUpDown className="size-4" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-60 outline-none">
          <BaseSelect.Popup
            className={cn(popupStyle, "max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto p-1")}
          >
            {options.map((option) => (
              <BaseSelect.Item key={option.value} value={option.value} disabled={option.disabled} className={optionStyle}>
                <BaseSelect.ItemText className="flex-1">{option.label}</BaseSelect.ItemText>
                <BaseSelect.ItemIndicator>
                  <Check className="size-4 text-signal" strokeWidth={2.5} />
                </BaseSelect.ItemIndicator>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
