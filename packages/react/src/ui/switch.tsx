import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@quoin-ui/core";
import type { ComponentProps } from "react";
import { disabledStyle, focusRing } from "./styles";

export type SwitchProps = Omit<ComponentProps<typeof BaseSwitch.Root>, "className"> & { className?: string };

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root
      className={cn(
        "flex h-6 w-10 shrink-0 items-center rounded-full bg-input p-0.5 transition-colors duration-150 data-checked:bg-primary",
        focusRing,
        disabledStyle,
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="size-5 rounded-full bg-card shadow-raised transition-transform duration-150 ease-settle data-checked:translate-x-4" />
    </BaseSwitch.Root>
  );
}
