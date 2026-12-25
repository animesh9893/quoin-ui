import { cn } from "@animesh9893/quoin-core";
import { Badge } from "@animesh9893/quoin-react";

export interface Stat {
  label: string;
  value: string;
  /** Change against the previous period, already formatted. */
  change?: { text: string; direction: "better" | "worse" | "same" };
  detail?: string;
  /** Colours the figure when the number itself is the news. */
  tone?: "success" | "warning" | "destructive";
}

const valueTone = { success: "text-success", warning: "text-warning", destructive: "text-destructive" } as const;
const changeTone = { better: "success", worse: "destructive", same: "neutral" } as const;

export function StatGrid({
  stats,
  size = "default",
}: {
  stats: ReadonlyArray<Stat>;
  /** `compact` is a slim strip, for pages where the numbers aren't the point. */
  size?: "default" | "compact";
}) {
  const compact = size === "compact";
  return (
    <dl
      className={cn(
        "gap-px overflow-hidden rounded-xl bg-border shadow-card",
        compact ? "flex flex-wrap" : "grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]",
      )}
    >
      {stats.map((stat) => (
        <div key={stat.label} className={cn("flex flex-col bg-card", compact ? "flex-1 basis-28 gap-0.5 px-4 py-3" : "gap-2 p-5")}>
          <dt className={cn("text-muted-foreground", compact ? "text-xs" : "text-sm")}>{stat.label}</dt>
          <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span
              className={cn(
                "font-display font-semibold tracking-tight",
                compact ? "text-xl" : "text-3xl",
                stat.tone && valueTone[stat.tone],
              )}
            >{stat.value}</span>
            {stat.change && <Badge tone={changeTone[stat.change.direction]}>{stat.change.text}</Badge>}
          </dd>
          {stat.detail && <dd className="text-sm text-muted-foreground">{stat.detail}</dd>}
        </div>
      ))}
    </dl>
  );
}
