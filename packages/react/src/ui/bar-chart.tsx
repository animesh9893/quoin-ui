"use client";

import { cn } from "@animesh9893/quoin-core";
import { useState } from "react";
import { focusRing } from "./styles";

const fills = {
  neutral: "bg-foreground/20",
  signal: "bg-signal",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
} as const;

export interface BarSeries {
  label: string;
  tone?: keyof typeof fills;
}

export interface BarDatum {
  /** What the bar stands for, such as "14:00" or "Mon". */
  label: string;
  /** One number, or one per series, stacked from the bottom. */
  value: number | readonly number[];
  /** Draws this bar in the signal colour. Single series only. */
  highlight?: boolean;
}

export interface BarChartProps {
  /** Required: it names the chart for screen readers. */
  label: string;
  data: ReadonlyArray<BarDatum>;
  /** Names and colours for stacked values. A legend is shown for two or more. */
  series?: ReadonlyArray<BarSeries>;
  format?: (value: number) => string;
  /** Height of the bars in px. */
  height?: number;
  /** Shown when there is no data. */
  empty?: string;
  className?: string;
}

/** Bars over time or across categories. Point at or tab to a bar to read it. */
export function BarChart({
  label,
  data,
  series,
  format = String,
  height = 160,
  empty = "No data yet.",
  className,
}: BarChartProps) {
  const [active, setActive] = useState<number | null>(null);
  if (data.length === 0) return <p className={cn("py-10 text-center text-sm text-muted-foreground", className)}>{empty}</p>;

  const parts = (datum: BarDatum) => (typeof datum.value === "number" ? [datum.value] : datum.value);
  const total = (datum: BarDatum) => parts(datum).reduce((sum, n) => sum + n, 0);
  const max = Math.max(1, ...data.map(total));
  const describe = (datum: BarDatum) =>
    series && typeof datum.value !== "number"
      ? `${datum.label}: ${parts(datum)
          .map((n, i) => `${series[i]?.label ?? ""} ${format(n)}`.trim())
          .join(", ")}`
      : `${datum.label}: ${format(total(datum))}`;
  const shown = active === null ? undefined : data[active];

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <div className="flex flex-wrap gap-x-4">
          {series && series.length > 1 &&
            series.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span aria-hidden className={cn("size-2 rounded-sm", fills[item.tone ?? "neutral"])} />
                {item.label}
              </span>
            ))}
        </div>
        <span aria-hidden className="ml-auto tabular-nums">
          {shown ? describe(shown) : `Highest ${format(max)}`}
        </span>
      </div>
      <ul aria-label={label} className="flex items-stretch gap-px sm:gap-1" style={{ height }} onMouseLeave={() => setActive(null)}>
        {data.map((datum, index) => (
          <li key={`${datum.label}-${index}`} className="flex min-w-0 flex-1">
            <button
              type="button"
              aria-label={describe(datum)}
              // One tab stop for the whole chart; arrow keys move between bars.
              tabIndex={index === (active ?? data.length - 1) ? 0 : -1}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(index)}
              onKeyDown={(event) => {
                const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                if (!step) return;
                event.preventDefault();
                const bars = event.currentTarget.closest("ul")!.querySelectorAll("button");
                bars[index + step]?.focus();
              }}
              className={cn(
                "flex w-full flex-col-reverse justify-start rounded-sm transition-colors duration-150 hover:bg-foreground/5",
                focusRing,
              )}
            >
              {parts(datum).map((value, part) =>
                value > 0 ? (
                  <span
                    key={part}
                    className={cn(
                      "w-full shrink-0 last:rounded-t-sm",
                      datum.highlight && !series ? fills.signal : fills[series?.[part]?.tone ?? "neutral"],
                    )}
                    style={{ height: `max(2px, ${(value / max) * 100}%)` }}
                  />
                ) : null,
              )}
            </button>
          </li>
        ))}
      </ul>
      <div aria-hidden className="flex justify-between text-xs text-muted-foreground">
        <span>{data[0]!.label}</span>
        {data.length > 1 && <span>{data[data.length - 1]!.label}</span>}
      </div>
    </div>
  );
}
