"use client";

import {
  Button,
  Checkbox,
  EmptyState,
  Input,
  Pagination,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@animesh9893/quoin-react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

export interface Column<Row> {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: Row) => string | number;
  align?: "start" | "end";
}

export interface DataTableProps<Row> {
  /** Describes the table for screen readers. */
  label: string;
  rows: ReadonlyArray<Row>;
  columns: ReadonlyArray<Column<Row>>;
  rowId: (row: Row) => string;
  /** Text to match when searching. Omit to hide the search box. */
  searchText?: (row: Row) => string;
  searchPlaceholder?: string;
  pageSize?: number;
  loading?: boolean;
  empty?: ReactNode;
  /** Shown while rows are selected. Omit to turn selection off. */
  selectionActions?: (rows: Row[], clear: () => void) => ReactNode;
  toolbar?: ReactNode;
}

type Sort = { id: string; direction: "asc" | "desc" } | null;

const compare = (a: string | number, b: string | number) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });

export function DataTable<Row>({
  label,
  rows,
  columns,
  rowId,
  searchText,
  searchPlaceholder = "Search",
  pageSize = 10,
  loading = false,
  empty = <EmptyState title="Nothing here yet" />,
  selectionActions,
  toolbar,
}: DataTableProps<Row>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [requestedPage, setPage] = useState(1);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = needle && searchText ? rows.filter((r) => searchText(r).toLowerCase().includes(needle)) : [...rows];
    const value = sort && columns.find((c) => c.id === sort.id)?.sortValue;
    if (value) {
      const sign = sort.direction === "asc" ? 1 : -1;
      matches.sort((a, b) => sign * compare(value(a), value(b)));
    }
    return matches;
  }, [rows, columns, query, sort, searchText]);

  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  // Derived from `rows`, so deleted rows drop out of the selection by themselves.
  const selectedRows = rows.filter((r) => selected.has(rowId(r)));
  const visibleSelected = visible.filter((r) => selected.has(rowId(r))).length;

  const toggle = (ids: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) on ? next.add(id) : next.delete(id);
      return next;
    });

  const cycleSort = (id: string) => {
    setPage(1);
    setSort((s) => (s?.id !== id ? { id, direction: "asc" } : s.direction === "asc" ? { id, direction: "desc" } : null));
  };

  const width = columns.length + (selectionActions ? 1 : 0);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-card shadow-card">
      {(searchText || toolbar || selectionActions) && (
        <div className="flex min-h-16 flex-wrap items-center gap-2 p-3">
          {selectionActions && selectedRows.length > 0 ? (
            <>
              <span className="px-1 text-sm font-medium tabular-nums">{selectedRows.length} selected</span>
              {selectionActions(selectedRows, () => setSelected(new Set()))}
              <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            </>
          ) : (
            <>
              {searchText && (
                <Input
                  type="search"
                  aria-label={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                  className="max-w-64"
                />
              )}
              <div className="ml-auto flex items-center gap-2">{toolbar}</div>
            </>
          )}
        </div>
      )}

      <Table aria-label={label} aria-busy={loading}>
        <TableHeader>
          <tr>
            {selectionActions && (
              <TableHead className="w-12 pr-0">
                <Checkbox
                  aria-label="Select all rows on this page"
                  checked={visible.length > 0 && visibleSelected === visible.length}
                  indeterminate={visibleSelected > 0 && visibleSelected < visible.length}
                  onCheckedChange={(on) => toggle(visible.map(rowId), on)}
                />
              </TableHead>
            )}
            {columns.map((column) => {
              const direction = sort?.id === column.id ? sort.direction : null;
              const Icon = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ChevronsUpDown;
              return (
                <TableHead
                  key={column.id}
                  aria-sort={direction ? (direction === "asc" ? "ascending" : "descending") : undefined}
                  className={column.align === "end" ? "text-right" : undefined}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => cycleSort(column.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {column.header}
                      <Icon aria-hidden className="size-3.5" />
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </tr>
        </TableHeader>
        <TableBody>
          {loading
            ? Array.from({ length: Math.min(pageSize, 5) }, (_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: width }, (_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="w-3/4" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : visible.map((row) => {
                const id = rowId(row);
                return (
                  <TableRow key={id} data-selected={selected.has(id) ? "" : undefined}>
                    {selectionActions && (
                      <TableCell className="w-12 pr-0">
                        <Checkbox
                          aria-label={`Select ${id}`}
                          checked={selected.has(id)}
                          onCheckedChange={(on) => toggle([id], on)}
                        />
                      </TableCell>
                    )}
                    {columns.map((column) => (
                      <TableCell key={column.id} className={column.align === "end" ? "text-right tabular-nums" : undefined}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
          {!loading && visible.length === 0 && (
            <tr>
              <td colSpan={width}>
                {rows.length === 0 ? (
                  empty
                ) : (
                  <EmptyState
                    title={`No matches for “${query.trim()}”`}
                    action={
                      <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                        Clear search
                      </Button>
                    }
                  />
                )}
              </td>
            </tr>
          )}
        </TableBody>
      </Table>

      {!loading && pageCount > 1 && (
        <Pagination
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          className="justify-end border-t border-border p-3"
        />
      )}
    </div>
  );
}
