import { cn } from "@animesh9893/quoin-core";
import { Button, Text, useToast } from "@animesh9893/quoin-react";
import { Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.show({ title: "Couldn't copy", description: "Select the text and copy it by hand.", tone: "destructive" });
    }
  };
  return { copied, copy };
}

function CopyIcon({ copied }: { copied: boolean }) {
  const icon = "col-start-1 row-start-1 transition-[scale,opacity] duration-300 ease-spring";
  return (
    <span className="grid">
      <Copy className={cn(icon, copied && "scale-50 opacity-0")} />
      <Check className={cn(icon, "text-signal", !copied && "scale-50 opacity-0")} strokeWidth={2.5} />
    </span>
  );
}

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="mb-12 flex max-w-2xl flex-col gap-3 pt-6 md:pt-10">
      <Text as="h1" variant="display" className="text-5xl">
        {title}
      </Text>
      <Text muted className="text-pretty">
        {children}
      </Text>
    </header>
  );
}

export function Code({ children, className }: { children: string; className?: string }) {
  const { copied, copy } = useCopy(children);
  return (
    <div className={cn("relative rounded-xl bg-card shadow-card", className)}>
      <pre
        tabIndex={0}
        className="overflow-x-auto rounded-xl p-4 pr-14 font-mono text-xs leading-relaxed outline-none focus-visible:outline-2 focus-visible:outline-ring"
      >
        <code>{children}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={copied ? "Copied" : "Copy code"}
        className="absolute right-2 top-2"
        onClick={copy}
      >
        <CopyIcon copied={copied} />
      </Button>
    </div>
  );
}

/** Copies the command that adds a registry item to a project. */
export function InstallButton({ item }: { item: string }) {
  const { copied, copy } = useCopy(`npx shadcn@latest add @quoin/${item}`);
  return (
    <Button
      variant="ghost"
      size="sm"
      className="font-mono text-xs font-normal text-muted-foreground"
      aria-label={copied ? "Copied" : `Copy the install command for ${item}`}
      onClick={copy}
    >
      add {item}
      <CopyIcon copied={copied} />
    </Button>
  );
}

/** One component in the gallery. */
export function Specimen({
  title,
  item,
  className,
  children,
}: {
  title: string;
  item: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-2xl bg-card shadow-card", className)}>
      <div className="flex items-center justify-between pl-5 pr-2 pt-2">
        <h2 className="text-sm font-medium">{title}</h2>
        <InstallButton item={item} />
      </div>
      <div className="flex flex-1 flex-col p-5 pt-4">{children}</div>
    </section>
  );
}

/** A full-width block or flow, shown on the page itself. */
export function Showcase({
  title,
  description,
  item,
  children,
}: {
  title: string;
  description?: string;
  item?: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-20 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Text as="h2" variant="title">
            {title}
          </Text>
          {description && (
            <Text variant="small" muted>
              {description}
            </Text>
          )}
        </div>
        {item && <InstallButton item={item} />}
      </div>
      {children}
    </section>
  );
}
