import { cn } from "@animesh9893/quoin-core";
import type { ReactNode } from "react";

export interface TimelineEvent {
  id: string;
  title: ReactNode;
  detail?: ReactNode;
  /** Already formatted. Leave out for steps that haven't happened. */
  time?: string;
  /** `current` is happening now, `next` is still to come. */
  state?: "done" | "current" | "next" | "failed";
}

const dot = {
  done: "bg-foreground",
  current: "bg-signal outline-4 outline-signal/20",
  next: "bg-card inset-ring-2 inset-ring-control",
  failed: "bg-destructive",
} as const;
const spoken = { done: "", current: "Now: ", next: "Still to come: ", failed: "Failed: " } as const;

/** Where something stands: what happened, what is happening, what comes next. */
export function ActivityTimeline({ label, events }: { label: string; events: ReadonlyArray<TimelineEvent> }) {
  return (
    <ol aria-label={label} className="flex flex-col">
      {events.map(({ id, title, detail, time, state = "done" }, index) => (
        <li key={id} aria-current={state === "current" ? "step" : undefined} className="relative flex gap-3 pb-5 last:pb-0">
          {index < events.length - 1 && <span className="absolute bottom-0 left-[5px] top-3 w-0.5 bg-border" />}
          <span className={cn("relative mt-1 size-3 shrink-0 rounded-full", dot[state])} />
          <div className={cn("min-w-0 flex-1 text-sm", state === "next" && "text-muted-foreground")}>
            <div className="flex justify-between gap-3">
              <p className="font-medium">
                <span className="sr-only">{spoken[state]}</span>
                {title}
              </p>
              {time && <span className="shrink-0 text-xs leading-5 tabular-nums text-muted-foreground">{time}</span>}
            </div>
            {detail && <div className="text-muted-foreground">{detail}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
