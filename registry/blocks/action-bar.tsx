import { cn } from "@animesh9893/quoin-core";
import type { ReactNode } from "react";

/**
 * A screen's submit, approve and deny buttons. On a phone they fill the width and stay at the bottom while the
 * content scrolls. From `@md` they sit after the content.
 *
 * Put it last in a `flex flex-1 flex-col` column. Set `--page-x` on the page to its side padding, so the bar
 * reaches both edges.
 */
export function ActionBar({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      data-slot="action-bar"
      className={cn(
        // `:where` keeps these weaker than a class on the button itself.
        "flex gap-2 [:where(&)>*]:flex-1 @md:justify-end @md:[:where(&)>*]:flex-none",
        "@max-md:sticky @max-md:bottom-0 @max-md:z-10 @max-md:mt-auto @max-md:-mx-(--page-x,0px) @max-md:border-t @max-md:border-border @max-md:bg-(--action-bar,var(--background)) @max-md:px-(--page-x,0px) @max-md:pt-3 @max-md:pb-[max(1rem,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}
