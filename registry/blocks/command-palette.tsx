"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { Kbd } from "@animesh9893/quoin-react";
import { Search } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export interface Command {
  id: string;
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  run: () => void;
}

export interface CommandGroup {
  label: string;
  items: Command[];
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandGroup[];
  placeholder?: string;
}

/** Opens with Ctrl+K or ⌘K, plus whatever button you wire to `onOpenChange`. */
export function CommandPalette({ open, onOpenChange, groups, placeholder = "Type a command" }: CommandPaletteProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      onOpenChange(!open);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[3px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-[12vh] z-50 w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-float outline-none transition-[scale,opacity] duration-400 ease-spring data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-120 data-starting-style:scale-92 data-starting-style:opacity-0">
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <Autocomplete.Root
            inline
            open
            autoHighlight="always"
            items={groups.map((group) => ({ value: group.label, items: group.items }))}
            itemToStringValue={(command: Command) => command.label}
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <Autocomplete.Input
                aria-label={placeholder}
                placeholder={placeholder}
                className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <Kbd>Esc</Kbd>
            </div>
            <Autocomplete.Empty className="px-4 py-8 text-center text-sm text-muted-foreground empty:p-0">
              No commands match
            </Autocomplete.Empty>
            <Autocomplete.List className="max-h-80 overflow-y-auto p-2 empty:p-0">
              {(group: { value: string; items: Command[] }) => (
                <Autocomplete.Group key={group.value} items={group.items} className="not-first:mt-2">
                  <Autocomplete.GroupLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                    {group.value}
                  </Autocomplete.GroupLabel>
                  <Autocomplete.Collection>
                    {(command: Command) => (
                      <Autocomplete.Item
                        key={command.id}
                        value={command}
                        onClick={() => {
                          onOpenChange(false);
                          command.run();
                        }}
                        className="flex h-10 cursor-default select-none items-center gap-3 rounded-lg px-2 text-sm outline-none data-highlighted:bg-accent [&_svg]:size-4 [&_svg]:text-muted-foreground data-highlighted:[&_svg]:text-signal"
                      >
                        {command.icon}
                        <span className="flex-1">{command.label}</span>
                        {command.shortcut && <Kbd>{command.shortcut}</Kbd>}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
          </Autocomplete.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
