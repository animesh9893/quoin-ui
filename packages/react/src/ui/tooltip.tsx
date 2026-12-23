"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ComponentProps, ReactElement, ReactNode } from "react";

export const TooltipProvider = BaseTooltip.Provider;

export interface TooltipProps {
  content: ReactNode;
  side?: ComponentProps<typeof BaseTooltip.Positioner>["side"];
  /** The element being described. It must accept a ref and be focusable. */
  children: ReactElement;
}

/** A hint for sighted users only. Icon buttons still need their own `aria-label`. */
export function Tooltip({ content, side = "top", children }: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={6} className="z-70">
          <BaseTooltip.Popup className="origin-(--transform-origin) rounded-lg bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-solid transition-[scale,opacity] duration-300 ease-spring data-ending-style:opacity-0 data-ending-style:duration-100 data-instant:duration-0 data-starting-style:scale-85 data-starting-style:opacity-0">
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
