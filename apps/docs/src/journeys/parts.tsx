import { Button, Card, Text } from "@animesh9893/quoin-react";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const media = { src: "./media/run.webm", poster: "./media/run.webp", captions: [{ src: "./media/run.en.vtt", srcLang: "en", label: "English" }] };

/** Page padding for the example screens. An `ActionBar` brings its own space below. */
export const page =
  "flex flex-1 flex-col gap-4 p-(--page-x) [--page-x:1rem] @2xl:gap-6 @2xl:[--page-x:2rem] @max-md:has-data-[slot=action-bar]:pb-0";

/** Padding, and a heading with a line under it that reaches both edges. */
export function Screen({ title, back, actions, children }: { title: string; back?: () => void; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className={page}>
      <div className="-mx-(--page-x) flex min-h-9 items-center gap-2 border-b border-border px-(--page-x) pb-3">
        {back && (
          <Button variant="ghost" size="icon-sm" aria-label="Back" onClick={back} className="-ml-2">
            <ArrowLeft />
          </Button>
        )}
        <Text as="h2" variant="heading" className="min-w-0 flex-1 truncate @2xl:text-2xl">
          {title}
        </Text>
        {actions}
      </div>
      {children}
    </div>
  );
}

export interface ListItem {
  id: string;
  title: string;
  detail: string;
  /** A badge or one small button. */
  end?: ReactNode;
}

/** Rows that read the same on a phone and a desktop, so nothing has to scroll sideways. */
export function List({ label, items }: { label?: string; items: ReadonlyArray<ListItem> }) {
  return (
    <section aria-label={label}>
      {label && <h3 className="mb-2 text-sm font-medium">{label}</h3>}
      <Card>
        <ul className="divide-y divide-border">
          {items.map(({ id, title, detail, end }) => (
            <li key={id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{title}</p>
                <p className="text-muted-foreground">{detail}</p>
              </div>
              {end}
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
