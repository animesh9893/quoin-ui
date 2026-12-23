import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";
import { disabledStyle, focusRing } from "./styles";

export type SwitchProps = Omit<ComponentProps<typeof BaseSwitch.Root>, "className"> & { className?: string };

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root
      className={cn(
        "group flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-control p-0.5 shadow-[inset_0_1px_3px_rgb(0_0_0/0.25)] transition-colors duration-300 data-checked:bg-signal",
        focusRing,
        disabledStyle,
        className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.35)] transition-[translate,width] duration-400 ease-spring group-active:w-6 data-checked:translate-x-4 data-checked:group-active:translate-x-3" />
    </BaseSwitch.Root>
  );
}
