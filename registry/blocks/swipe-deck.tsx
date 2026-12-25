"use client";

import { cn } from "@animesh9893/quoin-core";
import { Button, Card } from "@animesh9893/quoin-react";
import { Undo2 } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ActionBar } from "./action-bar";

export type SwipeChoice = "yes" | "no";

export interface SwipeDeckProps<Item> {
  /** Keep decided items in the list and add new ones at the end. */
  items: ReadonlyArray<Item>;
  getId: (item: Item) => string;
  renderItem: (item: Item) => ReactNode;
  /** Say what happens, such as "Apply" and "Pass". */
  labels: Record<SwipeChoice, ReactNode>;
  onDecide: (item: Item, choice: SwipeChoice) => void;
  /** Shows an Undo button. Take back what `onDecide` did. */
  onUndo?: (item: Item) => void;
  /** Shown after the last item. */
  empty: ReactNode;
}

const THRESHOLD = 96;

/** Decide on one thing at a time: buttons, a swipe, or the left and right arrow keys. */
export function SwipeDeck<Item>({ items, getId, renderItem, labels, onDecide, onUndo, empty }: SwipeDeckProps<Item>) {
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const start = useRef<number | null>(null);
  const item = items[index];
  const next = items[index + 1];
  const previous = items[index - 1];

  const decide = (choice: SwipeChoice) => {
    if (!item) return;
    onDecide(item, choice);
    setOffset(0);
    setIndex(index + 1);
  };
  const undo = () => {
    if (!previous || !onUndo) return;
    onUndo(previous);
    setIndex(index - 1);
  };

  const release = (event: PointerEvent) => {
    if (start.current === null) return;
    start.current = null;
    if (event.type === "pointerup" && Math.abs(offset) > THRESHOLD) decide(offset > 0 ? "yes" : "no");
    else setOffset(0);
  };

  return (
    <div
      role="group"
      aria-label="Review one at a time"
      className="@container flex flex-1 flex-col gap-4"
      onKeyDown={(event: KeyboardEvent) => {
        // A held key would decide a whole pile at once.
        if (event.repeat || (event.target as HTMLElement).closest("input, textarea, select")) return;
        if (event.key === "ArrowRight") decide("yes");
        else if (event.key === "ArrowLeft") decide("no");
      }}
    >
      <p role="status" className="text-center text-sm tabular-nums text-muted-foreground">
        {item ? `${index + 1} of ${items.length}` : "All reviewed"}
      </p>
      {item ? (
        <div className="relative">
          {next && <Card aria-hidden className="absolute inset-x-3 -bottom-2 top-4 opacity-60" />}
          <Card
            key={getId(item)}
            className={cn(
              "relative touch-pan-y select-none overflow-hidden",
              offset === 0 && "transition-[translate,rotate] duration-400 ease-spring",
            )}
            style={{ translate: `${offset}px`, rotate: `${offset / 40}deg` }}
            onPointerDown={(event) => {
              if (event.button !== 0 || (event.target as HTMLElement).closest("button, a, input, textarea")) return;
              start.current = event.clientX;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => start.current !== null && setOffset(event.clientX - start.current)}
            onPointerUp={release}
            onPointerCancel={release}
          >
            {renderItem(item)}
            {Math.abs(offset) > 24 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-4 rounded-lg px-3 py-1.5 text-sm font-semibold shadow-float",
                  offset > 0 ? "left-4 bg-signal text-signal-foreground" : "right-4 bg-foreground text-background",
                  Math.abs(offset) < THRESHOLD && "opacity-50",
                )}
              >
                {offset > 0 ? labels.yes : labels.no}
              </span>
            )}
          </Card>
        </div>
      ) : (
        empty
      )}
      <ActionBar className="@md:pt-2">
        {onUndo && (
          <Button variant="ghost" size="icon" className="flex-none" aria-label="Undo last choice" disabled={!previous} onClick={undo}>
            <Undo2 />
          </Button>
        )}
        <Button variant="outline" className="@md:flex-1" disabled={!item} onClick={() => decide("no")}>
          {labels.no}
        </Button>
        <Button className="@md:flex-1" disabled={!item} onClick={() => decide("yes")}>
          {labels.yes}
        </Button>
      </ActionBar>
    </div>
  );
}
