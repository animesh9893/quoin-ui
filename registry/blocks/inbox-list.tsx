import { cn } from "@animesh9893/quoin-core";
import { Avatar, Badge, EmptyState } from "@animesh9893/quoin-react";
import { ChevronRight, Inbox } from "lucide-react";
import type { ComponentProps } from "react";

export interface InboxItem {
  id: string;
  from: string;
  title: string;
  /** One line that says what is wanted, not the first line of the message. */
  summary: string;
  time: string;
  unread?: boolean;
  badge?: { text: string; tone: ComponentProps<typeof Badge>["tone"] };
}

export interface InboxListProps {
  /** Most important first, such as "Needs you" and "Everything else". Empty sections are left out. */
  sections: ReadonlyArray<{ label: string; items: ReadonlyArray<InboxItem> }>;
  onOpen: (item: InboxItem) => void;
  /** What a filter kept out of the list. Always say so, so people can trust it. */
  heldBack?: { count: number; onOpen: () => void };
}

const row =
  "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left outline-none transition-colors duration-200 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** Messages, alerts and requests in one list, sorted by whether they need you. */
export function InboxList({ sections, onOpen, heldBack }: InboxListProps) {
  const filled = sections.filter((section) => section.items.length > 0);
  return (
    <div className="flex flex-col gap-5">
      {filled.length === 0 && <EmptyState icon={<Inbox />} title="Nothing needs you" description="New messages and alerts show up here." />}
      {filled.map((section) => (
        <section key={section.label} aria-label={section.label}>
          <h2 className="flex justify-between px-3 pb-1 text-sm font-medium text-muted-foreground">
            {section.label} <span className="tabular-nums">{section.items.length}</span>
          </h2>
          <ul>
            {section.items.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => onOpen(item)} className={cn(row, "items-start py-2.5")}>
                  <Avatar name={item.from} size="sm" />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="flex items-center gap-2">
                      <span className={cn("truncate", item.unread && "font-semibold")}>{item.title}</span>
                      <span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">{item.time}</span>
                      {item.unread && <span role="img" aria-label="Unread" className="size-2 shrink-0 rounded-full bg-signal" />}
                    </span>
                    <span className="line-clamp-2 text-muted-foreground">{item.summary}</span>
                    {item.badge && <Badge tone={item.badge.tone} className="mt-1.5">{item.badge.text}</Badge>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {heldBack && heldBack.count > 0 && (
        <button type="button" onClick={heldBack.onOpen} className={cn(row, "h-11 text-sm text-muted-foreground")}>
          <span className="flex-1">{heldBack.count} held back as noise</span>
          <ChevronRight className="size-4" />
        </button>
      )}
    </div>
  );
}
