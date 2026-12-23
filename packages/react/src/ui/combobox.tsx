"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn, inputRecipe } from "@animesh9893/quoin-core";
import { Check, ChevronsUpDown } from "lucide-react";
import { inputStyle } from "./input";
import type { SelectOption } from "./select";
import { optionStyle, popupStyle } from "./styles";

export interface ComboboxProps<Value extends string> {
  options: ReadonlyArray<SelectOption<Value>>;
  value?: Value | null;
  onValueChange?: (value: Value | null) => void;
  placeholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  className?: string;
  /** Only needed outside a `Field`. */
  "aria-label"?: string;
}

/** A select with type-to-filter, for lists too long to scan. */
export function Combobox<Value extends string>({
  options,
  value,
  onValueChange,
  placeholder = "Search…",
  emptyMessage = "No matches",
  disabled,
  className,
  "aria-label": ariaLabel,
}: ComboboxProps<Value>) {
  const selected = value === undefined ? undefined : (options.find((o) => o.value === value) ?? null);
  return (
    <BaseCombobox.Root
      items={options}
      value={selected}
      onValueChange={(next) => onValueChange?.(next ? (next as SelectOption<Value>).value : null)}
      disabled={disabled}
    >
      <BaseCombobox.InputGroup className={cn("relative", className)}>
        <BaseCombobox.Input
          aria-label={ariaLabel}
          placeholder={placeholder}
          className={cn(inputRecipe(), inputStyle, "pr-9")}
        />
        <BaseCombobox.Trigger
          aria-label="Show options"
          className="absolute inset-y-0 right-0 flex w-9 cursor-pointer items-center justify-center text-muted-foreground"
        >
          <ChevronsUpDown className="size-4" />
        </BaseCombobox.Trigger>
      </BaseCombobox.InputGroup>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner sideOffset={6} className="z-60 outline-none">
          <BaseCombobox.Popup
            className={cn(popupStyle, "max-h-[min(var(--available-height),20rem)] w-(--anchor-width) overflow-y-auto")}
          >
            <BaseCombobox.Empty className="p-3 text-sm text-muted-foreground empty:p-0">
              {emptyMessage}
            </BaseCombobox.Empty>
            <BaseCombobox.List className="p-1 empty:p-0">
              {(option: SelectOption<Value>) => (
                <BaseCombobox.Item key={option.value} value={option} disabled={option.disabled} className={optionStyle}>
                  <span className="flex-1">{option.label}</span>
                  <BaseCombobox.ItemIndicator>
                    <Check className="size-4 text-signal" strokeWidth={2.5} />
                  </BaseCombobox.ItemIndicator>
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}
