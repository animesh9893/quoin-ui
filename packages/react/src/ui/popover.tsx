"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps, ReactNode } from "react";
import { popupStyle } from "./styles";

export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverClose = BasePopover.Close;

export interface PopoverContentProps
  extends Pick<ComponentProps<typeof BasePopover.Positioner>, "side" | "align" | "sideOffset"> {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function PopoverContent({ title, side, align, sideOffset = 8, className, children }: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner side={side} align={align} sideOffset={sideOffset} className="z-60">
        <BasePopover.Popup className={cn(popupStyle, "w-72 max-w-(--available-width) p-4 text-sm", className)}>
          {title && <BasePopover.Title className="mb-1 font-semibold">{title}</BasePopover.Title>}
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
