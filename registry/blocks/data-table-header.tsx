"use client";

import { cn } from "@animesh9893/quoin-core";
import {
  Button,
  Checkbox,
  Field,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@animesh9893/quoin-react";
import type { RowData } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  EllipsisVertical,
  EyeOff,
  ListFilter,
  MoveHorizontal,
  PinOff,
  PanelLeft,
  PanelRight,
} from "lucide-react";
import { useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  columnLabel,
  filterKind,
  type DataTableColumn,
  type DataTableInstance,
  type FilterKind,
  type RangeFilter,
} from "./data-table-columns";

interface ColumnProps<Row extends RowData> {
  table: DataTableInstance<Row>;
  column: DataTableColumn<Row>;
}

/** Puts `id` where `targetId` is. Only columns in the same pinned area can swap. */
export function moveColumn<Row extends RowData>(table: DataTableInstance<Row>, id: string, targetId: string) {
  const swap = (ids: string[]) => {
    const from = ids.indexOf(id);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0) return ids;
    const next = ids.toSpliced(from, 1);
    next.splice(to, 0, id);
    return next;
  };
  if (table.getColumn(id)?.getIsPinned()) {
    table.setColumnPinning(({ start, end }) => ({ start: swap(start), end: swap(end) }));
  } else {
    table.setColumnOrder(swap(table.getAllLeafColumns().map((column) => column.id)));
  }
}

function neighbours<Row extends RowData>(table: DataTableInstance<Row>, column: DataTableColumn<Row>) {
  const area = table.getPinnedVisibleLeafColumns(column.getIsPinned() || "center").filter((c) => c.accessorFn);
  const index = area.findIndex((c) => c.id === column.id);
  return { before: area[index - 1], after: area[index + 1] };
}

const headButton = "size-6 rounded-md text-muted-foreground [&_svg]:size-3.5";

/**
 * Filter and menu buttons. They float over the name while you point at the column, so they never cut it short.
 * Touch screens cannot point, so there they are always shown.
 */
export function ColumnActions<Row extends RowData>({ table, column, onFit }: ColumnProps<Row> & { onFit: () => void }) {
  const end = column.columnDef.meta?.align === "end";
  return (
    <div
      className={cn(
        "absolute inset-y-px flex items-center bg-muted opacity-0 transition-opacity duration-150 group-hover/head:opacity-100 has-focus-visible:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:static pointer-coarse:opacity-100",
        end ? "start-1" : "end-1.5",
      )}
    >
      <ColumnFilter table={table} column={column} />
      <ColumnMenu table={table} column={column} onFit={onFit} />
    </div>
  );
}

function ColumnMenu<Row extends RowData>({
  table,
  column,
  onFit,
}: ColumnProps<Row> & { onFit: () => void }) {
  const sorted = column.getIsSorted();
  const pinned = column.getIsPinned();
  const { before, after } = neighbours(table, column);
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" size="icon-sm" className={headButton} aria-label={`${columnLabel(column)} column menu`} />}
      >
        <EllipsisVertical />
      </MenuTrigger>
      <MenuContent align="end">
        {column.getCanSort() && (
          <>
            <MenuItem icon={<ArrowUp />} onClick={() => column.toggleSorting(false)}>
              Sort ascending
            </MenuItem>
            <MenuItem icon={<ArrowDown />} onClick={() => column.toggleSorting(true)}>
              Sort descending
            </MenuItem>
            {sorted && <MenuItem onClick={() => column.clearSorting()}>Clear sort</MenuItem>}
            <MenuSeparator />
          </>
        )}
        {column.getCanPin() && (
          <>
            {pinned !== "start" && (
              <MenuItem icon={<PanelLeft />} onClick={() => column.pin("start")}>
                Pin to left
              </MenuItem>
            )}
            {pinned !== "end" && (
              <MenuItem icon={<PanelRight />} onClick={() => column.pin("end")}>
                Pin to right
              </MenuItem>
            )}
            {pinned && (
              <MenuItem icon={<PinOff />} onClick={() => column.pin(false)}>
                Unpin
              </MenuItem>
            )}
            <MenuSeparator />
          </>
        )}
        <MenuItem icon={<ArrowLeft />} disabled={!before} onClick={() => before && moveColumn(table, column.id, before.id)}>
          Move left
        </MenuItem>
        <MenuItem icon={<ArrowRight />} disabled={!after} onClick={() => after && moveColumn(table, column.id, after.id)}>
          Move right
        </MenuItem>
        {column.getCanResize() && (
          <MenuItem icon={<MoveHorizontal />} onClick={onFit}>
            Fit to content
          </MenuItem>
        )}
        {column.getCanHide() && (
          <MenuItem icon={<EyeOff />} onClick={() => column.toggleVisibility(false)}>
            Hide column
          </MenuItem>
        )}
      </MenuContent>
    </Menu>
  );
}

function RangeInputs<Value extends number | string>({
  type,
  labels,
  value,
  onChange,
  parse,
}: {
  type: "number" | "date";
  labels: [from: string, to: string];
  value: RangeFilter<Value>;
  onChange: (value: RangeFilter<Value> | undefined) => void;
  parse: (text: string) => Value;
}) {
  const update = (patch: RangeFilter<Value>) => {
    const next = { ...value, ...patch };
    onChange(next.from === undefined && next.to === undefined ? undefined : next);
  };
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["from", "to"] as const).map((end, i) => (
        <Field key={end} label={labels[i]}>
          <Input
            type={type}
            step="any"
            value={value[end] ?? ""}
            onChange={(event) => update({ [end]: event.target.value === "" ? undefined : parse(event.target.value) })}
          />
        </Field>
      ))}
    </div>
  );
}

function SetFilter<Row extends RowData>({ column }: { column: DataTableColumn<Row> }) {
  const [query, setQuery] = useState("");
  const chosen = (column.getFilterValue() as string[] | undefined) ?? [];
  const fixed = column.columnDef.meta?.options;
  const counts = new Map<string, number>();
  if (!fixed) {
    for (const [value, count] of column.getFacetedUniqueValues()) {
      const key = String(value ?? "");
      counts.set(key, (counts.get(key) ?? 0) + count);
    }
  }
  // Keep chosen values listed even when other filters leave them with no rows.
  const values = fixed ?? [...new Set([...counts.keys(), ...chosen])].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const shown = values.filter((value) => value.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 200);
  return (
    <div className="flex flex-col gap-2">
      {values.length > 8 && (
        <Input type="search" aria-label="Find a value" placeholder="Find a value" value={query} onChange={(e) => setQuery(e.target.value)} />
      )}
      <div className="-mx-1 flex max-h-60 flex-col overflow-y-auto px-1">
        {shown.map((value) => (
          <label key={value} className="flex min-h-8 cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox
              checked={chosen.includes(value)}
              onCheckedChange={(on) => {
                const next = on ? [...chosen, value] : chosen.filter((v) => v !== value);
                column.setFilterValue(next.length ? next : undefined);
              }}
            />
            <span className="flex-1 truncate">{value || "Blank"}</span>
            {!fixed && <span className="tabular-nums text-muted-foreground">{(counts.get(value) ?? 0).toLocaleString()}</span>}
          </label>
        ))}
        {shown.length === 0 && <p className="py-2 text-muted-foreground">No values match</p>}
      </div>
    </div>
  );
}

function FilterControl<Row extends RowData>({ kind, column }: { kind: FilterKind; column: DataTableColumn<Row> }) {
  const value = column.getFilterValue();
  // Table methods lose their column when passed on their own, so wrap them.
  const setValue = (next: unknown) => column.setFilterValue(next);
  switch (kind) {
    case "set":
      return <SetFilter column={column} />;
    case "number":
      return (
        <RangeInputs<number>
          type="number"
          labels={["At least", "At most"]}
          value={(value as RangeFilter<number>) ?? {}}
          onChange={setValue}
          parse={Number}
        />
      );
    case "date":
      return (
        <RangeInputs<string>
          type="date"
          labels={["From", "To"]}
          value={(value as RangeFilter<string>) ?? {}}
          onChange={setValue}
          parse={String}
        />
      );
    case "text":
      return (
        <Field label="Contains">
          <Input value={(value as string) ?? ""} onChange={(e) => setValue(e.target.value || undefined)} />
        </Field>
      );
  }
}

function ColumnFilter<Row extends RowData>({ table, column }: ColumnProps<Row>) {
  const kind = filterKind(table, column);
  if (!kind) return null;
  const active = column.getIsFiltered();
  const label = columnLabel(column);
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn(headButton, active && "text-signal")}
            aria-label={active ? `Filter ${label}, on` : `Filter ${label}`}
          />
        }
      >
        <ListFilter />
      </PopoverTrigger>
      <PopoverContent align="start" className={kind === "date" ? "w-80" : "w-64"}>
        <div className="flex flex-col gap-3">
          <FilterControl kind={kind} column={column} />
          <Button variant="outline" size="sm" disabled={!active} onClick={() => column.setFilterValue(undefined)}>
            Clear filter
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** The column name. Click to sort, Shift-click to sort by several, drag to move the column. */
export function ColumnTitle<Row extends RowData>({ table, column, children }: ColumnProps<Row> & { children: ReactNode }) {
  const sorted = column.getIsSorted();
  const position = column.getSortIndex();
  const severalSorts = table.state.sorting.length > 1;
  const end = column.columnDef.meta?.align === "end";

  const startDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || event.pointerType === "touch") return; // Touch drags scroll the table.
    const button = event.currentTarget;
    const origin = event.clientX;
    let dragging = false;
    const move = (e: PointerEvent) => {
      if (!dragging && Math.abs(e.clientX - origin) < 8) return;
      dragging = true;
      button.dataset.dragging = "";
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("th[data-column]");
      const targetId = over?.dataset.column;
      if (!over || !targetId || targetId === column.id || !button.closest("table")?.contains(over)) return;
      const target = table.getColumn(targetId);
      if (!target?.accessorFn || target.getIsPinned() !== column.getIsPinned()) return;
      // Wait until the pointer passes the middle, or columns of different widths flicker back and forth.
      const box = over.getBoundingClientRect();
      const forward = target.getIndex() > column.getIndex();
      const middle = box.left + box.width / 2;
      if (forward ? e.clientX > middle : e.clientX < middle) moveColumn(table, column.id, targetId);
    };
    const stop = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", stop);
      removeEventListener("pointercancel", stop);
      delete button.dataset.dragging;
      // Letting go also fires a click, which would sort the column.
      if (dragging) {
        const swallow = (e: MouseEvent) => e.stopPropagation();
        addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", swallow, { capture: true }));
      }
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
  };

  return (
    <button
      type="button"
      onPointerDown={startDrag}
      onClick={column.getToggleSortingHandler()}
      className={cn(
        "flex h-full min-w-0 flex-1 cursor-pointer select-none items-center gap-1 rounded-sm outline-none transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-dragging:cursor-grabbing data-dragging:text-signal",
        end && "order-last justify-end",
        sorted && "text-foreground",
      )}
    >
      <span data-content={column.id} className="truncate">
        {children}
      </span>
      {column.getIsFiltered() && <span aria-hidden title="Filtered" className="size-1.5 shrink-0 rounded-full bg-signal" />}
      {sorted && (
        <ArrowUp
          aria-hidden
          className={cn("size-3.5 shrink-0 text-signal transition-[rotate] duration-300 ease-spring", sorted === "desc" && "rotate-180")}
        />
      )}
      {sorted && severalSorts && <span className="tabular-nums text-muted-foreground">{position + 1}</span>}
    </button>
  );
}
