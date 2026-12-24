import { Badge, Card, EmptyState } from "@animesh9893/quoin-react";
import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

export interface AttentionItem {
  id: string;
  /** What is wrong, in plain words. */
  title: string;
  /** How big it is and since when. */
  detail: string;
  severity: "warning" | "critical";
  /** The button or link that starts fixing it. */
  action: ReactNode;
}

/** Problems first. Put it at the top of a dashboard, above the numbers. */
export function AttentionList({ items, allClear }: { items: ReadonlyArray<AttentionItem>; allClear: string }) {
  if (items.length === 0) {
    return (
      <Card>
        <EmptyState icon={<CircleCheck />} title="All clear" description={allClear} className="py-8" />
      </Card>
    );
  }
  return (
    <Card>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
            <Badge tone={item.severity === "critical" ? "destructive" : "warning"}>
              {item.severity === "critical" ? "Failing" : "Warning"}
            </Badge>
            <div className="min-w-48 flex-1 text-sm">
              <p className="font-medium">{item.title}</p>
              <p className="text-muted-foreground">{item.detail}</p>
            </div>
            {item.action}
          </li>
        ))}
      </ul>
    </Card>
  );
}
