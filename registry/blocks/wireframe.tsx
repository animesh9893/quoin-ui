"use client";

import { Button, SegmentedControl, SlidingIndicator, Text } from "@animesh9893/quoin-react";
import { useState, type ReactNode } from "react";

/** A phone-sized screen. Its content sees a container 360px wide, so use `@md:` rather than `md:`. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-[376px] max-w-full rounded-[2.5rem] bg-foreground/10 p-2 shadow-card">
      <div className="@container flex h-[680px] flex-col max-md:h-[min(680px,calc(100svh-8rem))] overflow-hidden rounded-[2rem] bg-background">
        <div aria-hidden className="mx-auto mt-2 h-1.5 w-20 shrink-0 rounded-full bg-foreground/15" />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

/** A desktop window. */
export function BrowserFrame({ address, children }: { address?: string; children: ReactNode }) {
  return (
    <div className="flex h-[680px] w-full flex-col max-md:h-[min(680px,calc(100svh-8rem))] overflow-hidden rounded-xl bg-background shadow-card">
      <div aria-hidden className="flex h-9 shrink-0 items-center gap-1.5 border-b border-border bg-card px-3">
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        {address && <span className="mx-auto truncate text-xs text-muted-foreground">{address}</span>}
      </div>
      <div className="@container flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
    </div>
  );
}

export interface JourneyScreen {
  id: string;
  title: string;
  device: "phone" | "desktop";
  address?: string;
  /** What the person is thinking when they arrive. */
  wants: string;
  /** What is on screen, most important first. */
  shows: ReadonlyArray<string>;
  /** What happens when it goes wrong, is empty or takes long. */
  otherwise: string;
  /** Registry blocks the screen is made of. */
  blocks?: ReadonlyArray<string>;
  /** Call `go` with another screen's id from the real buttons, so the wireframe can be walked through. */
  render: (go: (screenId: string) => void) => ReactNode;
}

export interface JourneyBoardProps {
  title: string;
  /** Who does this, and what they have at the end. */
  goal: string;
  screens: ReadonlyArray<JourneyScreen>;
}

function Frame({ screen, go }: { screen: JourneyScreen; go: (id: string) => void }) {
  const content = screen.render(go);
  return screen.device === "phone" ? <PhoneFrame>{content}</PhoneFrame> : <BrowserFrame address={screen.address}>{content}</BrowserFrame>;
}

/** Every screen of one user journey, to walk through one at a time or to see side by side. */
export function JourneyBoard({ title, goal, screens }: JourneyBoardProps) {
  const [view, setView] = useState<"walk" | "map">("walk");
  const [activeId, setActiveId] = useState(screens[0]?.id ?? "");
  const index = Math.max(0, screens.findIndex((screen) => screen.id === activeId));
  const screen = screens[index];
  if (!screen) return null;

  return (
    <section aria-label={title} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div className="max-w-2xl">
          <Text as="h2" variant="title">{title}</Text>
          <Text variant="small" muted>{goal}</Text>
        </div>
        <SegmentedControl
          label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: "walk", label: "Walk through" },
            { value: "map", label: "All screens" },
          ]}
        />
      </div>

      {view === "map" ? (
        <ol className="flex gap-6 overflow-x-auto p-1 pb-4">
          {screens.map((item, position) => (
            <li key={item.id} className="flex shrink-0 flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveId(item.id);
                  setView("walk");
                }}
                className="cursor-pointer rounded-lg text-left text-sm font-medium outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                {position + 1}. {item.title}
              </button>
              {/* Pictures of the screens: nothing inside can be focused or clicked. */}
              <div inert style={{ zoom: 0.5, width: item.device === "phone" ? 376 : 1040 }}>
                <Frame screen={item} go={() => {}} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <nav aria-label={`Screens in ${title}`} className="relative flex gap-1 overflow-x-auto">
            <SlidingIndicator target="[aria-current=step]" value={screen.id} className="rounded-lg bg-card shadow-key" />
            {screens.map((item, position) => (
              <button
                key={item.id}
                type="button"
                aria-current={item === screen ? "step" : undefined}
                onClick={() => setActiveId(item.id)}
                className="z-1 flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=step]:text-foreground"
              >
                <span className="tabular-nums text-xs">{position + 1}</span>
                {item.title}
              </button>
            ))}
          </nav>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div key={screen.id} className="min-w-0">
              <Frame screen={screen} go={setActiveId} />
            </div>
            <dl className="flex flex-col gap-4 text-sm *:flex *:flex-col *:gap-1 [&_dt]:font-medium [&_dd]:text-muted-foreground">
              <div>
                <dt>They're thinking</dt>
                <dd>“{screen.wants}”</dd>
              </div>
              <div>
                <dt>On screen, in this order</dt>
                <dd>
                  <ol className="flex list-inside list-decimal flex-col gap-1">
                    {screen.shows.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ol>
                </dd>
              </div>
              <div>
                <dt>If it isn't that simple</dt>
                <dd>{screen.otherwise}</dd>
              </div>
              {screen.blocks && (
                <div>
                  <dt>Made of</dt>
                  <dd className="font-mono text-xs leading-relaxed">{screen.blocks.join(", ")}</dd>
                </div>
              )}
              <div className="mt-2 flex-row! gap-2!">
                <Button variant="outline" size="sm" disabled={index === 0} onClick={() => setActiveId(screens[index - 1]!.id)}>
                  Back
                </Button>
                <Button variant="outline" size="sm" disabled={index === screens.length - 1} onClick={() => setActiveId(screens[index + 1]!.id)}>
                  Next screen
                </Button>
              </div>
            </dl>
          </div>
        </>
      )}
    </section>
  );
}
