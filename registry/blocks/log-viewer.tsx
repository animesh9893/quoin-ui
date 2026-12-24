"use client";

import { cn } from "@animesh9893/quoin-core";
import { Badge, Button, Input, SegmentedControl } from "@animesh9893/quoin-react";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface LogLine {
  id: string;
  /** Already formatted. */
  time: string;
  level: "info" | "warning" | "error";
  text: string;
}

export interface LogViewerProps {
  label: string;
  /** Oldest first. */
  lines: ReadonlyArray<LogLine>;
  /** More lines are still arriving. */
  live?: boolean;
  className?: string;
}

/** Only this many are drawn, newest last. Offer a download for the rest. */
const MAX_LINES = 2000;

/** A log that follows new lines until you scroll up, and can show only the problems. */
export function LogViewer({ label, lines, live = false, className }: LogViewerProps) {
  const box = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState<"all" | "problems">("all");
  const [search, setSearch] = useState("");
  const [following, setFollowing] = useState(true);

  const term = search.trim().toLowerCase();
  const matching = lines.filter(
    (line) => (show === "all" || line.level !== "info") && (!term || line.text.toLowerCase().includes(term)),
  );
  const shown = matching.slice(-MAX_LINES);
  const last = shown.at(-1)?.id;

  useEffect(() => {
    if (following && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [following, last, shown.length]);

  return (
    <section aria-label={label} className={cn("flex min-h-0 flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          label="Lines to show"
          value={show}
          onValueChange={setShow}
          options={[
            { value: "all", label: "Everything" },
            { value: "problems", label: "Problems" },
          ]}
        />
        <Input aria-label="Search the log" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 min-w-32 flex-1" />
        {live && <Badge tone="primary">Live</Badge>}
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          ref={box}
          tabIndex={0}
          role="log"
          aria-label={label}
          aria-live="off"
          onScroll={({ currentTarget: el }) => setFollowing(el.scrollHeight - el.scrollTop - el.clientHeight < 32)}
          className="h-full max-h-96 overflow-y-auto rounded-xl bg-card py-2 font-mono text-xs leading-relaxed shadow-well inset-ring inset-ring-border outline-none focus-visible:outline-2 focus-visible:outline-ring"
        >
          {matching.length > MAX_LINES && <p className="px-3 py-1 text-muted-foreground">Showing the last {MAX_LINES} of {matching.length} lines</p>}
          {shown.map((line) => (
            <div
              key={line.id}
              className={cn(
                "flex gap-3 px-3 py-0.5",
                line.level === "warning" && "bg-warning-soft text-warning-soft-foreground",
                line.level === "error" && "bg-destructive-soft text-destructive-soft-foreground",
              )}
            >
              <span className="shrink-0 tabular-nums opacity-60">{line.time}</span>
              <span className="min-w-0 whitespace-pre-wrap break-words">
                {line.level !== "info" && <span className="sr-only">{line.level}: </span>}
                {line.text}
              </span>
            </div>
          ))}
          {shown.length === 0 && (
            <p className="px-3 py-6 text-center text-muted-foreground">{lines.length ? "No lines match" : live ? "Waiting for the first line" : "Nothing was logged"}</p>
          )}
        </div>
        {!following && (
          <Button size="sm" className="absolute bottom-3 left-1/2 -translate-x-1/2" onClick={() => setFollowing(true)}>
            <ArrowDown /> {live ? "Follow new lines" : "Jump to the end"}
          </Button>
        )}
      </div>
    </section>
  );
}
