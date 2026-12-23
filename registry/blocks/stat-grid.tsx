import { Badge } from "@animesh9893/quoin-react";

export interface Stat {
  label: string;
  value: string;
  /** Change against the previous period, already formatted. */
  change?: { text: string; direction: "better" | "worse" | "same" };
  detail?: string;
}

const changeTone = { better: "success", worse: "destructive", same: "neutral" } as const;

export function StatGrid({ stats }: { stats: ReadonlyArray<Stat> }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-px overflow-hidden rounded-xl bg-border shadow-card">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col gap-2 bg-card p-5">
          <dt className="text-sm text-muted-foreground">{stat.label}</dt>
          <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-3xl font-semibold tracking-tight">{stat.value}</span>
            {stat.change && <Badge tone={changeTone[stat.change.direction]}>{stat.change.text}</Badge>}
          </dd>
          {stat.detail && <dd className="text-sm text-muted-foreground">{stat.detail}</dd>}
        </div>
      ))}
    </dl>
  );
}
