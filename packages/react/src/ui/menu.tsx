"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@animesh9893/quoin-core";
import type { ComponentProps, ReactNode } from "react";
import { optionStyle, popupStyle } from "./styles";

export const Menu = BaseMenu.Root;
export const MenuTrigger = BaseMenu.Trigger;

export interface MenuContentProps
  extends Pick<ComponentProps<typeof BaseMenu.Positioner>, "side" | "align" | "sideOffset"> {
  children: ReactNode;
  className?: string;
}

export function MenuContent({ side, align = "start", sideOffset = 6, className, children }: MenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner side={side} align={align} sideOffset={sideOffset} className="z-60 outline-none">
        <BaseMenu.Popup className={cn(popupStyle, "max-h-(--available-height) min-w-44 overflow-y-auto p-1", className)}>
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export interface MenuItemProps extends Omit<ComponentProps<typeof BaseMenu.Item>, "className"> {
  icon?: ReactNode;
  shortcut?: string;
  destructive?: boolean;
  className?: string;
}

export function MenuItem({ icon, shortcut, destructive, className, children, ...props }: MenuItemProps) {
  return (
    <BaseMenu.Item
      className={cn(
        optionStyle,
        "[&_svg]:size-4",
        destructive &&
          "text-destructive-soft-foreground data-highlighted:bg-destructive-soft data-highlighted:text-destructive-soft-foreground",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="flex-1">{children}</span>
      {shortcut && <kbd className="pl-4 font-sans text-xs text-muted-foreground">{shortcut}</kbd>}
    </BaseMenu.Item>
  );
}

export function MenuGroup({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <BaseMenu.Group>
      <BaseMenu.GroupLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{label}</BaseMenu.GroupLabel>
      {children}
    </BaseMenu.Group>
  );
}

export function MenuSeparator() {
  return <BaseMenu.Separator className="-mx-1 my-1 h-px bg-border" />;
}
