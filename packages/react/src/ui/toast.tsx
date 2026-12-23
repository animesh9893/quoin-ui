"use client";

import { Toast } from "@base-ui/react/toast";
import { cn } from "@animesh9893/quoin-core";
import { X } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { Button } from "./button";

type ToastTone = "neutral" | "success" | "warning" | "destructive";

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Such as Undo. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it closes; 0 keeps it open. */
  duration?: number;
}

const markStyle: Record<ToastTone, string> = {
  neutral: "bg-muted-foreground",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

/* Collapsed, toasts sit behind the newest one like a deck of cards. Hover or focus fans them out. */
const toastMotion = [
  "[--gap:0.625rem] [--peek:0.625rem] [--shrink:calc(1-var(--toast-index)*0.05)]",
  "[--offset:calc(var(--toast-offset-y)*-1-var(--toast-index)*var(--gap)+var(--toast-swipe-movement-y))]",
  "absolute bottom-0 right-0 z-[calc(1000-var(--toast-index))] h-(--toast-frontmost-height,var(--toast-height)) w-full origin-bottom",
  "transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-index)*var(--peek)*-1+var(--toast-swipe-movement-y)))_scale(var(--shrink))]",
  "transition-[transform,opacity,height] duration-500 ease-spring",
  "data-expanded:h-(--toast-height) data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--offset))]",
  "data-starting-style:transform-[translateY(130%)] data-starting-style:opacity-0",
  "data-ending-style:opacity-0 data-ending-style:duration-250 data-ending-style:ease-out [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:transform-[translateY(60%)_scale(0.96)]",
  "data-ending-style:data-[swipe-direction=right]:transform-[translateX(120%)] data-ending-style:data-[swipe-direction=down]:transform-[translateY(120%)]",
  "data-limited:opacity-0",
  // Bridges the gaps, so moving the pointer between toasts does not collapse the stack.
  "after:absolute after:inset-x-0 after:top-full after:h-(--gap)",
];

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection={["right", "down"]}
      className={cn("rounded-xl bg-popover text-popover-foreground shadow-float", toastMotion)}
    >
      <Toast.Content className="flex items-center gap-3 overflow-hidden p-3 pl-4 transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100">
        <span aria-hidden className={cn("size-2 shrink-0 rounded-full", markStyle[toast.type as ToastTone])} />
        <div className="min-w-0 flex-1 text-sm">
          <Toast.Title className="font-medium" />
          <Toast.Description className="text-muted-foreground" />
        </div>
        {toast.actionProps && <Toast.Action render={<Button variant="outline" size="sm" />} />}
        <Toast.Close render={<Button variant="ghost" size="icon-sm" aria-label="Dismiss" />}>
          <X />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ));
}

/** Put once near the root of the app, then call `useToast()` anywhere below it. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed bottom-4 right-4 z-80 w-[min(24rem,calc(100vw-2rem))] outline-none">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

export function useToast() {
  const { add, close } = Toast.useToastManager();
  return useMemo(
    () => ({
      show: ({ title, description, tone = "neutral", action, duration }: ToastOptions) => {
        const id: string = add({
          title,
          description,
          type: tone,
          timeout: duration,
          priority: tone === "destructive" ? "high" : "low",
          actionProps: action && {
            children: action.label,
            onClick: () => {
              action.onClick();
              close(id);
            },
          },
        });
        return id;
      },
      close,
    }),
    [add, close],
  );
}
