"use client";

import { cn } from "@animesh9893/quoin-core";
import { Badge, Button, formatVideoTime, VideoPlayer, type VideoPlayerProps } from "@animesh9893/quoin-react";
import { useEffect, useRef, useState } from "react";

export interface VideoStep {
  id: string;
  /** Seconds from the start of the video. */
  time: number;
  label: string;
  detail?: string;
  /** Marks a step worth jumping to, and turns on the "Only problems" filter. */
  tone?: "warning" | "destructive";
}

export interface VideoStepsProps extends Omit<VideoPlayerProps, "ref" | "className"> {
  /** In time order. */
  steps: ReadonlyArray<VideoStep>;
  /** Heading of the list, such as "Transcript", "Chapters" or "What happened". */
  stepsLabel: string;
}

/** A video next to a list that follows it. Choosing a line jumps the video there. */
export function VideoSteps({ steps, stepsLabel, onTimeChange, ...player }: VideoStepsProps) {
  const video = useRef<HTMLVideoElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const reading = useRef(false);
  const [activeId, setActiveId] = useState<string>();
  const [onlyProblems, setOnlyProblems] = useState(false);
  const problems = steps.filter((step) => step.tone);
  const shown = onlyProblems ? problems : steps;

  // Keep the current line in view, unless the pointer is on the list. Scrolls the list, never the page.
  useEffect(() => {
    const box = list.current;
    const line = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !line || reading.current) return;
    box.scrollTo({ top: line.offsetTop - box.clientHeight / 3, behavior: "smooth" });
  }, [activeId, onlyProblems]);

  return (
    <div className="@container">
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_20rem]">
        <VideoPlayer
          ref={video}
          onTimeChange={(seconds, duration) => {
            setActiveId(steps.findLast((step) => step.time <= seconds)?.id);
            onTimeChange?.(seconds, duration);
          }}
          {...player}
        />
        {/* On wide screens the list is as tall as the video, whatever its length. */}
        <section aria-label={stepsLabel} className="relative min-h-0">
          <div className="flex flex-col gap-2 @3xl:absolute @3xl:inset-0">
            <div className="flex min-h-8 items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{stepsLabel}</h3>
              {problems.length > 0 && (
                <Button
                  variant={onlyProblems ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={onlyProblems}
                  onClick={() => setOnlyProblems(!onlyProblems)}
                >
                  Only problems <Badge tone="warning">{problems.length}</Badge>
                </Button>
              )}
            </div>
            <ol
              ref={list}
              onPointerEnter={() => (reading.current = true)}
              onPointerLeave={() => (reading.current = false)}
              className="relative flex max-h-72 flex-col gap-0.5 overflow-y-auto @3xl:max-h-none @3xl:flex-1"
            >
              {shown.map((step) => (
                <li key={step.id}>
                  <button
                    type="button"
                    disabled={!player.src}
                    aria-current={step.id === activeId ? "step" : undefined}
                    onClick={() => {
                      if (!video.current) return;
                      video.current.currentTime = step.time;
                      setActiveId(step.id);
                    }}
                    className="flex w-full cursor-pointer gap-3 rounded-lg px-2.5 py-2 text-left text-sm outline-none transition-colors duration-200 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-default aria-[current]:bg-foreground/7"
                  >
                    <span className={cn("w-9 shrink-0 text-xs leading-5 tabular-nums text-muted-foreground", step.id === activeId && "font-medium text-signal")}>
                      {formatVideoTime(step.time)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{step.label}</span>
                      {step.detail && <span className="block text-muted-foreground">{step.detail}</span>}
                    </span>
                    {step.tone && <Badge tone={step.tone} className="self-start">{step.tone === "warning" ? "Check" : "Failed"}</Badge>}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
