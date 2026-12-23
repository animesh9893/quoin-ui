import { Button, Text, useToast } from "@quoin-ui/react";
import { cn } from "@quoin-ui/core";
import { Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="mb-10 flex max-w-2xl flex-col gap-2">
      <Text as="h1" variant="display">
        {title}
      </Text>
      <Text muted>{children}</Text>
    </header>
  );
}

export function Code({ children, className }: { children: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  return (
    <div className={cn("relative rounded-lg border border-border bg-muted", className)}>
      <pre tabIndex={0} className="overflow-x-auto p-4 pr-14 font-mono text-sm leading-relaxed outline-none focus-visible:outline-2 focus-visible:outline-ring">
        <code>{children}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={copied ? "Copied" : "Copy code"}
        className="absolute right-2 top-2.5"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(children);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          } catch {
            toast.show({ title: "Couldn't copy", description: "Select the text and copy it by hand.", tone: "destructive" });
          }
        }}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
    </div>
  );
}

export function Example({
  title,
  description,
  install,
  flush,
  children,
}: {
  title: string;
  description?: string;
  /** Registry item name. */
  install?: string;
  /** For previews that draw their own frame. */
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="mb-14 flex flex-col gap-3">
      <div>
        <Text as="h2" variant="heading">
          {title}
        </Text>
        {description && (
          <Text variant="small" muted>
            {description}
          </Text>
        )}
      </div>
      <div className={cn(!flush && "rounded-xl border border-border p-5 md:p-8")}>{children}</div>
      {install && <Code>{`npx shadcn@latest add @quoin/${install}`}</Code>}
    </section>
  );
}
