"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cn } from "@quoin-ui/core";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { backdropStyle } from "./styles";

export const Dialog = BaseDialog.Root;
/** Compose with a button: `<DialogTrigger render={<Button />}>Open</DialogTrigger>` */
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

export interface DialogContentProps {
  /** Required: it names the dialog for screen readers. */
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** `center` is a modal. A side turns it into a full-height sheet. */
  side?: "center" | "left" | "right";
}

const sideStyle = {
  center:
    "left-1/2 top-1/2 max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-xl border data-ending-style:scale-97 data-starting-style:scale-97 data-ending-style:opacity-0 data-starting-style:opacity-0",
  left: "inset-y-0 left-0 w-[min(24rem,calc(100vw-3rem))] border-r data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
  right:
    "inset-y-0 right-0 w-[min(24rem,calc(100vw-3rem))] border-l data-ending-style:translate-x-full data-starting-style:translate-x-full",
} as const;

export function DialogContent({
  title,
  description,
  footer,
  children,
  className,
  side = "center",
}: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={backdropStyle} />
      <BaseDialog.Popup
        className={cn(
          "fixed z-50 flex flex-col border-border bg-popover text-popover-foreground shadow-overlay outline-none transition duration-200 ease-settle",
          sideStyle[side],
          className,
        )}
      >
        <header className="flex items-start justify-between gap-4 p-5 pb-0">
          <div className="flex flex-col gap-1">
            <BaseDialog.Title className="text-lg font-semibold">{title}</BaseDialog.Title>
            {description && (
              <BaseDialog.Description className="text-sm text-muted-foreground">{description}</BaseDialog.Description>
            )}
          </div>
          <BaseDialog.Close
            render={<Button variant="ghost" size="icon-sm" aria-label="Close" className="-mr-1.5 -mt-1" />}
          >
            <X />
          </BaseDialog.Close>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 p-5 pt-0">{footer}</footer>}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}
