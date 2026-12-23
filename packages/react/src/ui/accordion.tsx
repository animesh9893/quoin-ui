import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { cn } from "@animesh9893/quoin-core";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { focusRing } from "./styles";

export interface AccordionProps {
  items: ReadonlyArray<{ id: string; title: ReactNode; content: ReactNode }>;
  defaultOpen?: string[];
  /** Allow several items open at once. */
  multiple?: boolean;
  className?: string;
}

export function Accordion({ items, defaultOpen, multiple, className }: AccordionProps) {
  return (
    <BaseAccordion.Root
      defaultValue={defaultOpen}
      multiple={multiple}
      className={cn("divide-y divide-border border-y border-border", className)}
    >
      {items.map((item) => (
        <BaseAccordion.Item key={item.id} value={item.id}>
          <BaseAccordion.Header>
            <BaseAccordion.Trigger
              className={cn(
                "group flex w-full cursor-pointer items-center justify-between gap-4 rounded-sm py-4 text-left text-sm font-medium",
                focusRing,
              )}
            >
              {item.title}
              <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-400 ease-spring group-data-panel-open:rotate-180" />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="h-(--accordion-panel-height) overflow-hidden text-sm text-muted-foreground transition-[height] duration-350 ease-settle data-ending-style:h-0 data-starting-style:h-0">
            <div className="max-w-prose pb-4">{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
