"use client";

import { Toast } from "@base-ui/react/toast";
import { cn } from "@quoin-ui/core";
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

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection={["right", "down"]}
      className="w-full rounded-lg border border-border bg-popover text-popover-foreground shadow-overlay transition duration-200 ease-settle data-ending-style:translate-y-2 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-2 data-starting-style:opacity-0"
    >
      <Toast.Content className="flex items-start gap-3 p-4">
        <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", markStyle[toast.type as ToastTone])} />
        <div className="min-w-0 flex-1 text-sm">
          <Toast.Title className="font-medium" />
          <Toast.Description className="text-muted-foreground" />
        </div>
        {toast.actionProps && <Toast.Action render={<Button variant="outline" size="sm" />} />}
        <Toast.Close
          render={<Button variant="ghost" size="icon-sm" aria-label="Dismiss" className="-my-1 -mr-1.5" />}
        >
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
        <Toast.Viewport className="fixed bottom-4 right-4 z-80 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 outline-none">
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
