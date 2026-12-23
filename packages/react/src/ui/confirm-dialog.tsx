"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { cn } from "@quoin-ui/core";
import { useState, type ReactElement, type ReactNode } from "react";
import { Button } from "./button";
import { Field } from "./field";
import { Input } from "./input";
import { backdropStyle } from "./styles";

export interface ConfirmDialogProps {
  /** The element that opens the dialog, usually a `<Button>`. */
  trigger: ReactElement;
  title: ReactNode;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "destructive";
  /** Require the user to type this exact text first. Use for actions that cannot be undone. */
  confirmText?: string;
  /** The dialog stays open while this runs. If it throws, the message is shown. */
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "destructive",
  confirmText,
  onConfirm,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changeOpen = (next: boolean) => {
    if (pending) return;
    setOpen(next);
    if (next) {
      setTyped("");
      setError(null);
    }
  };

  const confirm = async () => {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      setOpen(false);
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : "That didn't work. Try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={changeOpen}>
      <AlertDialog.Trigger render={trigger} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={backdropStyle} />
        <AlertDialog.Popup
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[min(27rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-popover p-5 text-popover-foreground shadow-overlay outline-none",
            "transition duration-200 ease-settle data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0",
          )}
        >
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void confirm();
            }}
          >
            <div className="flex flex-col gap-1">
              <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
              <AlertDialog.Description className="text-sm text-muted-foreground">{description}</AlertDialog.Description>
            </div>
            {confirmText && (
              <Field
                label={
                  <>
                    Type <span className="font-mono">{confirmText}</span> to confirm
                  </>
                }
              >
                <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
              </Field>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive-soft-foreground">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <AlertDialog.Close render={<Button variant="outline" disabled={pending} />}>{cancelLabel}</AlertDialog.Close>
              <Button
                type="submit"
                variant={tone}
                loading={pending}
                disabled={confirmText !== undefined && typed !== confirmText}
              >
                {confirmLabel}
              </Button>
            </div>
          </form>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
