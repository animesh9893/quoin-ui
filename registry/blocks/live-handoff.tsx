"use client";

import { Alert, Badge, Button, EmptyState, Text } from "@animesh9893/quoin-react";
import { Timer } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ActionBar } from "./action-bar";

export interface LiveHandoffProps {
  /** What the person has to do, such as "Tick the “I'm not a robot” box". */
  title: string;
  /** Why the machine stopped, and what happens after. */
  description: string;
  /** Milliseconds since 1970. */
  expiresAt: number;
  /** The live session, usually an `<iframe title="Live browser">`. */
  children: ReactNode;
  doneLabel?: string;
  /** Throw an Error to show its message, for example when the task isn't finished yet. */
  onDone: () => Promise<void>;
  /** Give the session back unfinished. */
  onCancel: () => void;
  /** Start a new session after this one ran out. */
  onRestart?: () => void;
}

/** A person takes over a live session for a moment, then hands it back. */
export function LiveHandoff({
  title,
  description,
  expiresAt,
  children,
  doneLabel = "Done, carry on",
  onDone,
  onCancel,
  onRestart,
}: LiveHandoffProps) {
  // Empty until mounted, because the server's clock would not match.
  const [left, setLeft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (left === 0) {
    return (
      <EmptyState
        icon={<Timer />}
        title="This session ran out"
        description="Nothing was sent. Start a new session to pick up where it stopped."
        action={onRestart && <Button onClick={onRestart}>Start again</Button>}
      />
    );
  }

  return (
    <div className="@container flex h-full flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border pb-4">
        <div className="min-w-0 max-w-prose">
          <Text as="h2" variant="heading">{title}</Text>
          <Text variant="small" muted>{description}</Text>
        </div>
        {left !== null && (
          <Badge tone={left < 60 ? "warning" : "neutral"} className="tabular-nums">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} left
          </Badge>
        )}
      </div>
      {/* The signal ring says: what you do in here is real. */}
      <div className="min-h-64 flex-1 overflow-hidden rounded-xl bg-card outline-2 outline-signal *:size-full">{children}</div>
      {error && <Alert tone="warning">{error}</Alert>}
      <ActionBar>
        <Button variant="ghost" onClick={onCancel}>Not now</Button>
        <Button
          loading={busy}
          onClick={async () => {
            setBusy(true);
            setError(undefined);
            try {
              await onDone();
            } catch (cause) {
              setError(cause instanceof Error ? cause.message : "That didn't go through. Try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          {doneLabel}
        </Button>
      </ActionBar>
    </div>
  );
}
