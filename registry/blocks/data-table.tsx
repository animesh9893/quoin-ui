"use client";

import { cn } from "@animesh9893/quoin-core";
import {
  Button,
  Checkbox,
  EmptyState,
  Input,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedControl,
  Select,
  Skeleton,
} from "@animesh9893/quoin-react";
import {
  useTable,
  type ColumnFiltersState,
  type ColumnSizingState,
  type Header,
  type Row as TableRow,
  type RowData,
  type SortingState,
  type TableOptions,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Columns3, Download, Search, X } from "lucide-react";
import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  columnLabel,
  dataTableFeatures,
  matchesFilter,
  toCsv,
  type DataTableColumn,
  type DataTableColumns,
  type DataTableFeatures,
  type DataTableInstance,
} from "./data-table-columns";
import { ColumnActions, ColumnTitle } from "./data-table-header";

export { dataTableColumns, type DataTableColumns } from "./data-table-columns";

export type RowDensity = "compact" | "default" | "relaxed";

/** What the server needs to know to return the right rows. */
export interface DataTableQuery {
  search: string;
  sorting: SortingState;
  filters: ColumnFiltersState;
  pageIndex: number;
  pageSize: number;
}

export interface DataTableProps<Row extends RowData> {
  /** Describes the table for screen readers. */
  label: string;
  data: ReadonlyArray<Row>;
  /** Keep this outside the component or in `useMemo`. Build it with `dataTableColumns<Row>()`. */
  columns: DataTableColumns<Row>;
  /** A stable id for each row, so selection survives sorting and new data. */
  getRowId: (row: Row) => string;
  /** Rows per page. Leave out to scroll through every row; only the visible ones are drawn. */
  pageSize?: number;
  /** Height in pixels at which rows start to scroll under the header. */
  maxHeight?: number;
  /** Placeholder for the search box. Leave out to hide it. */
  searchPlaceholder?: string;
  loading?: boolean;
  empty?: ReactNode;
  /** Shown while rows are selected. Leave out to turn selection off. */
  selectionActions?: (rows: Row[], clear: () => void) => ReactNode;
  toolbar?: ReactNode;
  defaultDensity?: RowDensity;
  /** Lines between columns, as in a spreadsheet. */
  columnLines?: boolean;
  /** Shows a download button that saves the current rows as `<name>.csv`. */
  exportName?: string;
  /** Starting sort, filters, pinned, hidden or resized columns. */
  initialState?: TableOptions<DataTableFeatures, Row>["initialState"];
  /** Let a server search, sort, filter and page. `data` is then the current page. Needs `pageSize`. */
  server?: { rowCount: number; onQueryChange: (query: DataTableQuery) => void };
}

const ROW_HEIGHT: Record<RowDensity, number> = { compact: 32, default: 42, relaxed: 54 };
const HEADER_HEIGHT = 38;
/** Room for the sort arrow and filter dot beside a column name. */
const HEADER_BUTTONS = 28;
const SELECT_COLUMN = "select";
const PAGE_SIZES = [10, 25, 50, 100];
const count = new Intl.NumberFormat();

const headCell = "relative border-b border-border bg-muted px-3 text-xs font-medium text-muted-foreground";
/** Every cell is opaque, so pinned columns can slide over the others. */
const bodyCell =
  "border-b border-border/70 bg-card px-3 transition-colors duration-150 group-hover/row:bg-muted group-data-selected/row:bg-primary-soft";

function saveFile(name: string, text: string) {
  // The mark at the start makes Excel read accents correctly.
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Width of the visible area, so columns can share the space left over. */
function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry!.contentRect.width)));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

/** Final width of each column. Columns nobody has resized grow to fill the table. */
function fitColumns<Row extends RowData>(
  columns: ReadonlyArray<DataTableColumn<Row>>,
  sizing: ColumnSizingState,
  available: number,
): Record<string, number> {
  const spare = available - columns.reduce((sum, column) => sum + column.getSize(), 0);
  const flexible = columns.filter((column) => column.getCanResize() && sizing[column.id] === undefined);
  const base = flexible.reduce((sum, column) => sum + column.getSize(), 0);
  let left = Math.max(0, spare);
  const extra = new Map(
    flexible.map((column, i) => {
      const share = i === flexible.length - 1 ? left : Math.floor((Math.max(0, spare) * column.getSize()) / base);
      left -= share;
      return [column.id, share];
    }),
  );
  return Object.fromEntries(columns.map((column) => [column.id, column.getSize() + (extra.get(column.id) ?? 0)]));
}

function ViewOptions<Row extends RowData>({
  table,
  density,
  onDensityChange,
}: {
  table: DataTableInstance<Row>;
  density: RowDensity;
  onDensityChange: (density: RowDensity) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <Columns3 /> View
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <div className="flex flex-col gap-3">
          <SegmentedControl<RowDensity>
            label="Row height"
            fullWidth
            value={density}
            onValueChange={onDensityChange}
            options={[
              { value: "compact", label: "Compact" },
              { value: "default", label: "Default" },
              { value: "relaxed", label: "Relaxed" },
            ]}
          />
          <div role="group" aria-label="Columns" className="-mx-1 flex max-h-64 flex-col overflow-y-auto px-1">
            {table
              .getAllLeafColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <label key={column.id} className="flex min-h-8 cursor-pointer items-center gap-2.5">
                  <Checkbox checked={column.getIsVisible()} onCheckedChange={(on) => column.toggleVisibility(on)} />
                  <span className="truncate">{columnLabel(column)}</span>
                </label>
              ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              table.resetColumnVisibility();
              table.resetColumnOrder();
              table.resetColumnPinning();
              table.resetColumnSizing();
            }}
          >
            Reset columns
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface Layout {
  /** Position and look of each column's cells. */
  cells: Record<string, { style?: CSSProperties; className: string }>;
  /** Once every column has a fixed width, an empty column at this index takes the space that is left. */
  fillerIndex: number;
}

/** Where pinned columns stick. Keeps the same object until a column changes, so rows can skip work. */
function useLayout<Row extends RowData>(
  leaves: ReadonlyArray<DataTableColumn<Row>>,
  widths: Record<string, number>,
  columnLines: boolean,
): Layout {
  const shape = JSON.stringify(leaves.map((column) => [column.id, column.getIsPinned(), widths[column.id]]));
  return useMemo(() => {
    const columns = JSON.parse(shape) as Array<[id: string, pinned: "start" | "end" | false, width: number]>;
    const start = columns.filter(([, pinned]) => pinned === "start");
    const end = columns.filter(([, pinned]) => pinned === "end");
    const styles = new Map<string, CSSProperties>();
    let offset = 0;
    for (const [id, , width] of start) {
      styles.set(id, { insetInlineStart: offset });
      offset += width;
    }
    offset = 0;
    for (const [id, , width] of end.toReversed()) {
      styles.set(id, { insetInlineEnd: offset });
      offset += width;
    }
    const cells = Object.fromEntries(
      columns.map(([id, pinned]) => [
        id,
        {
          style: styles.get(id),
          className: cn(
            pinned && "sticky z-1",
            id === start.at(-1)?.[0] &&
              "after:pointer-events-none after:absolute after:inset-y-0 after:-end-2 after:w-2 after:bg-linear-to-r after:from-foreground/9 after:to-transparent after:opacity-0 after:transition-opacity after:duration-200 group-data-start/table:after:opacity-100",
            id === end[0]?.[0] &&
              "before:pointer-events-none before:absolute before:inset-y-0 before:-start-2 before:w-2 before:bg-linear-to-l before:from-foreground/9 before:to-transparent before:opacity-0 before:transition-opacity before:duration-200 group-data-end/table:before:opacity-100",
            columnLines && "border-e border-e-border/70",
          ),
        },
      ]),
    );
    return { cells, fillerIndex: columns.length - end.length };
  }, [shape, columnLines]);
}

interface RowViewProps<Row extends RowData> {
  table: DataTableInstance<Row>;
  row: TableRow<DataTableFeatures, Row>;
  /** Only here so that new column definitions redraw the row. */
  columns: DataTableColumns<Row>;
  selected: boolean;
  layout: Layout;
  height: number;
  position?: number;
}

function RowView<Row extends RowData>({ table, row, selected, layout, height, position }: RowViewProps<Row>) {
  const cells = row.getVisibleCells().map((cell) => {
    const { id, columnDef } = cell.column;
    return (
      <td key={cell.id} style={layout.cells[id]?.style} className={cn(bodyCell, layout.cells[id]?.className)}>
        <div
          data-content={id}
          className={cn(
            "truncate",
            id === SELECT_COLUMN && "overflow-visible",
            columnDef.meta?.align === "end" && "text-right tabular-nums",
          )}
        >
          <table.FlexRender cell={cell} />
        </div>
      </td>
    );
  });
  return (
    <tr aria-rowindex={position} data-selected={selected ? "" : undefined} style={{ height }} className="group/row">
      {cells.slice(0, layout.fillerIndex)}
      <td aria-hidden className={cn(bodyCell, "p-0")} />
      {cells.slice(layout.fillerIndex)}
    </tr>
  );
}

/** `table` is a new object on every render, so it does not count as a change. */
const MemoRow = memo(RowView, (before, after) =>
  (["row", "columns", "selected", "layout", "height", "position"] as const).every((key) => before[key] === after[key]),
) as typeof RowView;

interface RowsProps<Row extends RowData> extends Pick<RowViewProps<Row>, "table" | "columns" | "layout"> {
  rows: ReadonlyArray<TableRow<DataTableFeatures, Row>>;
  rowHeight: number;
  headerRows: number;
  scroller: RefObject<HTMLDivElement | null>;
  viewHeight: number;
  /** Draw only the rows in view. */
  windowed: boolean;
}

/** On its own, so scrolling redraws rows and nothing else. */
function Rows<Row extends RowData>({
  table,
  rows,
  columns,
  layout,
  rowHeight,
  headerRows,
  scroller,
  viewHeight,
  windowed,
}: RowsProps<Row>) {
  const virtualizer = useVirtualizer({
    count: rows.length,
    enabled: windowed,
    getScrollElement: () => scroller.current,
    estimateSize: () => rowHeight,
    getItemKey: (index) => rows[index]?.id ?? index,
    initialRect: { width: 0, height: viewHeight },
    overscan: 6,
  });
  useEffect(() => virtualizer.measure(), [virtualizer, rowHeight]);

  const draw = (row: TableRow<DataTableFeatures, Row>, position?: number) => (
    <MemoRow
      key={row.id}
      table={table}
      row={row}
      columns={columns}
      selected={row.getIsSelected()}
      layout={layout}
      height={rowHeight}
      position={position}
    />
  );
  if (!windowed) return rows.map((row) => draw(row));

  const items = virtualizer.getVirtualItems();
  const spacer = (height: number) =>
    height > 0 && (
      <tr aria-hidden style={{ height }}>
        <td className="p-0" />
      </tr>
    );
  return (
    <>
      {spacer(items[0]?.start ?? 0)}
      {items.map(({ index }) => {
        const row = rows[index];
        return row && draw(row, headerRows + index + 1);
      })}
      {spacer(virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0))}
    </>
  );
}

/** Sort, search, filter, resize, reorder, pin, hide, select and export, for ten rows or a hundred thousand. */
export function DataTable<Row extends RowData>({
  label,
  data,
  columns,
  getRowId,
  pageSize,
  maxHeight = 560,
  searchPlaceholder,
  loading = false,
  empty = <EmptyState title="Nothing here yet" />,
  selectionActions,
  toolbar,
  defaultDensity = "default",
  columnLines = false,
  exportName,
  initialState,
  server,
}: DataTableProps<Row>) {
  const scroller = useRef<HTMLDivElement>(null);
  const [density, setDensity] = useState(defaultDensity);
  const [edge, setEdge] = useState({ start: false, end: false });
  const width = useWidth(scroller);
  const selectable = Boolean(selectionActions);
  const paged = pageSize !== undefined;

  const allColumns = useMemo<DataTableColumns<Row>>(
    () =>
      selectable
        ? [
            {
              id: SELECT_COLUMN,
              size: 44,
              minSize: 44,
              enableResizing: false,
              enableHiding: false,
              enablePinning: false,
              header: ({ table }) => (
                <Checkbox
                  aria-label={paged ? "Select all rows on this page" : "Select all rows"}
                  className="size-4.5"
                  checked={paged ? table.getIsAllPageRowsSelected() : table.getIsAllRowsSelected()}
                  indeterminate={paged ? table.getIsSomePageRowsSelected() : table.getIsSomeRowsSelected()}
                  onCheckedChange={(on) => (paged ? table.toggleAllPageRowsSelected(on) : table.toggleAllRowsSelected(on))}
                />
              ),
              cell: ({ row }) => (
                <Checkbox
                  aria-label={`Select ${row.id}`}
                  className="size-4.5"
                  checked={row.getIsSelected()}
                  // Shift-clicking would also highlight the text in between.
                  onMouseDown={(event) => event.shiftKey && event.preventDefault()}
                  // TanStack's own handler adds Shift-click ranges.
                  onCheckedChange={(checked, { event }) =>
                    row.getToggleSelectedHandler()({ target: { checked }, shiftKey: "shiftKey" in event && event.shiftKey })
                  }
                />
              ),
            },
            ...columns,
          ]
        : columns,
    [columns, selectable, paged],
  );

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns: allColumns,
    getRowId,
    defaultColumn: { size: 160, minSize: 64, maxSize: 900, filterFn: matchesFilter },
    globalFilterFn: "includesString",
    sortDescFirst: false, // Ascending first for every column, numbers included.
    columnResizeMode: "onChange",
    enableRowSelection: selectable,
    initialState: {
      ...initialState,
      pagination: { pageIndex: 0, pageSize: pageSize ?? 10 },
      columnPinning: {
        start: [...(selectable ? [SELECT_COLUMN] : []), ...(initialState?.columnPinning?.start ?? [])],
        end: initialState?.columnPinning?.end ?? [],
      },
    },
    manualPagination: !paged || Boolean(server),
    manualSorting: Boolean(server),
    manualFiltering: Boolean(server),
    ...(server && { rowCount: server.rowCount }),
  });
  const { sorting, columnFilters, columnSizing, pagination } = table.state;
  const search: string = table.state.globalFilter ?? "";

  // Tell the server what to load. Waits a moment, so typing does not send a request per letter.
  const reportQuery = useRef(server?.onQueryChange);
  useEffect(() => {
    reportQuery.current = server?.onQueryChange;
  });
  const isServer = Boolean(server);
  const criteria = JSON.stringify([search, sorting, columnFilters]);
  const lastCriteria = useRef(criteria);
  useEffect(() => {
    if (!isServer) return;
    if (lastCriteria.current !== criteria) {
      lastCriteria.current = criteria;
      if (pagination.pageIndex !== 0) {
        table.setPageIndex(0); // Page 7 may no longer exist. The new page runs this effect again.
        return;
      }
    }
    const timer = setTimeout(
      () => reportQuery.current?.({ search, sorting, filters: columnFilters, ...pagination }),
      200,
    );
    return () => clearTimeout(timer);
    // `table` is a new object on every render, so it must not be a dependency.
  }, [isServer, criteria, pagination.pageIndex, pagination.pageSize]);

  const rows = table.getRowModel().rows;
  const rowHeight = ROW_HEIGHT[density];
  const leaves = table.getVisibleLeafColumns();
  const widths = fitColumns(leaves, columnSizing, width);
  const total = leaves.reduce((sum, column) => sum + widths[column.id]!, 0);
  const layout = useLayout(leaves, widths, columnLines);
  const { fillerIndex } = layout;
  const columnCount = leaves.length + 1;

  const updateEdges = () => {
    const box = scroller.current;
    if (!box) return;
    const x = Math.abs(box.scrollLeft);
    const next = { start: x > 0, end: x < box.scrollWidth - box.clientWidth - 1 };
    setEdge((now) => (now.start === next.start && now.end === next.end ? now : next));
  };
  useEffect(updateEdges, [total, width]);

  /** Lock current widths before a drag, so the other columns stay where they are. */
  const freezeWidths = () => table.setColumnSizing(widths);
  const setColumnWidth = (column: DataTableColumn<Row>, next: number) => {
    const { minSize = 64, maxSize = 900 } = column.columnDef;
    table.setColumnSizing({ ...widths, [column.id]: Math.round(Math.min(maxSize, Math.max(minSize, next))) });
  };
  const fitToContent = (column: DataTableColumn<Row>) => {
    const range = document.createRange();
    let widest = 0;
    for (const content of scroller.current!.querySelectorAll(`[data-content="${CSS.escape(column.id)}"]`)) {
      range.selectNodeContents(content);
      const buttons = content.closest("th") ? HEADER_BUTTONS : 0;
      widest = Math.max(widest, range.getBoundingClientRect().width + buttons);
    }
    setColumnWidth(column, Math.ceil(widest) + 28);
  };
  const resizeWithKeys = (column: DataTableColumn<Row>) => (event: ReactKeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 16 : event.key === "ArrowLeft" ? -16 : 0;
    if (!step) return;
    event.preventDefault();
    setColumnWidth(column, widths[column.id]! + step);
  };

  const headerRows = table.getHeaderGroups();

  const renderHeader = (header: Header<DataTableFeatures, Row, unknown>, isLeaf: boolean) => {
    const { column } = header;
    if (!isLeaf) {
      return (
        <th key={header.id} colSpan={header.colSpan} scope="colgroup" className={cn(headCell, "h-8 border-e")}>
          {!header.isPlaceholder && (
            <span className="block truncate">
              <table.FlexRender header={header} />
            </span>
          )}
        </th>
      );
    }
    const sorted = column.getIsSorted();
    const isData = Boolean(column.accessorFn);
    return (
      <th
        key={header.id}
        scope="col"
        data-column={column.id}
        aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
        style={{ ...layout.cells[column.id]?.style, height: HEADER_HEIGHT }}
        className={cn("group/head", headCell, layout.cells[column.id]?.className)}
      >
        <div
          className={cn("flex h-full items-center gap-0.5", column.columnDef.meta?.align === "end" && "justify-end")}
        >
          {isData && column.getCanSort() ? (
            <ColumnTitle table={table} column={column}>
              <table.FlexRender header={header} />
            </ColumnTitle>
          ) : (
            <span className="min-w-0 flex-1 truncate">
              <table.FlexRender header={header} />
            </span>
          )}
          {isData && <ColumnActions table={table} column={column} onFit={() => fitToContent(column)} />}
        </div>
        {column.getCanResize() && (
          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label={`Resize ${columnLabel(column)}`}
            aria-valuenow={widths[column.id]}
            aria-valuemin={column.columnDef.minSize}
            aria-valuemax={column.columnDef.maxSize}
            title="Drag to resize, double-click to fit"
            onMouseDown={(event) => {
              freezeWidths();
              header.getResizeHandler()(event);
            }}
            onTouchStart={(event) => {
              freezeWidths();
              header.getResizeHandler()(event);
            }}
            onDoubleClick={() => fitToContent(column)}
            onKeyDown={resizeWithKeys(column)}
            className={cn(
              "absolute inset-y-0 -end-1 z-2 flex w-2 cursor-col-resize touch-none select-none items-center justify-center outline-none",
              "after:h-4 after:w-px after:rounded-full after:bg-border after:transition-[height,width,background-color] after:duration-200 hover:after:h-full hover:after:w-0.5 hover:after:bg-signal focus-visible:after:h-full focus-visible:after:w-0.5 focus-visible:after:bg-signal",
              column.getIsResizing() && "after:h-full after:w-0.5 after:bg-signal",
            )}
          />
        )}
      </th>
    );
  };

  const filtering = search !== "" || columnFilters.length > 0;
  const clearFilters = () => {
    table.setGlobalFilter("");
    table.resetColumnFilters(true);
  };
  const selectedRows = selectable ? table.getSelectedRowModel().rows.map((row) => row.original) : [];
  const clearSelection = () => table.resetRowSelection(true);
  const matching = server ? server.rowCount : table.getPrePaginatedRowModel().rows.length;
  const everything = server ? server.rowCount : data.length;
  const hasFooter = leaves.some((column) => column.columnDef.footer);

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-card text-sm shadow-card">
      <div className="flex min-h-14 flex-wrap items-center gap-2 border-b border-border p-2.5">
        {selectionActions && selectedRows.length > 0 ? (
          <>
            <span className="px-1.5 font-medium tabular-nums">{count.format(selectedRows.length)} selected</span>
            {selectionActions(selectedRows, clearSelection)}
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              Clear
            </Button>
          </>
        ) : (
          <>
            {searchPlaceholder && (
              <div className="relative w-full max-w-64">
                <Search aria-hidden className="pointer-events-none absolute start-2.5 top-2 z-1 size-4 text-muted-foreground" />
                <Input
                  type="search"
                  aria-label={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  value={search}
                  onChange={(event) => table.setGlobalFilter(event.target.value)}
                  className="h-8 ps-8"
                />
              </div>
            )}
            {filtering && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X /> Clear filters
              </Button>
            )}
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          {toolbar}
          {exportName && (
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Download as CSV"
              onClick={() => saveFile(`${exportName}.csv`, toCsv(table))}
            >
              <Download />
            </Button>
          )}
          <ViewOptions table={table} density={density} onDensityChange={setDensity} />
        </div>
      </div>

      <div
        ref={scroller}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={updateEdges}
        style={{ maxHeight }}
        className="overflow-auto overscroll-x-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <table
          aria-label={label}
          aria-busy={loading}
          aria-rowcount={paged ? undefined : rows.length + headerRows.length}
          data-start={edge.start ? "" : undefined}
          data-end={edge.end ? "" : undefined}
          style={{ width: width ? Math.max(total, width) : "100%" }}
          className="group/table table-fixed border-separate border-spacing-0 text-left"
        >
          <colgroup>
            {leaves.slice(0, fillerIndex).map((column) => (
              <col key={column.id} style={{ width: widths[column.id] }} />
            ))}
            <col />
            {leaves.slice(fillerIndex).map((column) => (
              <col key={column.id} style={{ width: widths[column.id] }} />
            ))}
          </colgroup>

          <thead className="sticky top-0 z-3">
            {headerRows.map((group, depth) => {
              const isLeaf = depth === headerRows.length - 1;
              const split = group.headers.findIndex((header) => header.column.getIsPinned() === "end");
              const at = split < 0 ? group.headers.length : split;
              return (
                <tr key={group.id}>
                  {group.headers.slice(0, at).map((header) => renderHeader(header, isLeaf))}
                  <td aria-hidden className={cn(headCell, "p-0")} />
                  {group.headers.slice(at).map((header) => renderHeader(header, isLeaf))}
                </tr>
              );
            })}
          </thead>

          <tbody>
            {loading && rows.length === 0 ? (
              Array.from({ length: Math.min(pageSize ?? 8, 8) }, (_, i) => (
                <tr key={i} style={{ height: rowHeight }}>
                  {leaves.map((column) => (
                    <td key={column.id} className={bodyCell}>
                      <Skeleton className="w-3/4" />
                    </td>
                  ))}
                  <td className={cn(bodyCell, "p-0")} />
                </tr>
              ))
            ) : (
              <>
                <Rows
                  table={table}
                  rows={rows}
                  columns={allColumns}
                  layout={layout}
                  rowHeight={rowHeight}
                  headerRows={headerRows.length}
                  scroller={scroller}
                  viewHeight={maxHeight}
                  windowed={!paged}
                />
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={columnCount} className="p-0">
                      <div className="sticky start-0" style={{ width: width || undefined }}>
                        {filtering ? (
                          <EmptyState
                            title="No rows match"
                            description="Try a different search, or clear the filters."
                            action={
                              <Button variant="outline" size="sm" onClick={clearFilters}>
                                Clear filters
                              </Button>
                            }
                          />
                        ) : (
                          empty
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            )}
          </tbody>

          {hasFooter && rows.length > 0 && (
            <tfoot className="sticky bottom-0 z-3">
              {table.getFooterGroups().slice(0, 1).map((group) => {
                const cells = group.headers.map((header) => (
                  <td
                    key={header.id}
                    style={{ ...layout.cells[header.column.id]?.style, height: HEADER_HEIGHT }}
                    className={cn(
                      "border-t border-border bg-muted px-3 font-medium",
                      header.column.columnDef.meta?.align === "end" && "text-right tabular-nums",
                      layout.cells[header.column.id]?.className,
                    )}
                  >
                    <div className="truncate">
                      <table.FlexRender footer={header} />
                    </div>
                  </td>
                ));
                return (
                  <tr key={group.id}>
                    {cells.slice(0, fillerIndex)}
                    <td aria-hidden className="border-t border-border bg-muted p-0" />
                    {cells.slice(fillerIndex)}
                  </tr>
                );
              })}
            </tfoot>
          )}
        </table>
      </div>

      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-3 py-2">
        <p aria-live="polite" className="tabular-nums text-muted-foreground">
          {matching === everything
            ? `${count.format(everything)} ${everything === 1 ? "row" : "rows"}`
            : `${count.format(matching)} of ${count.format(everything)} rows`}
        </p>
        {paged && (
          <div className="flex items-center gap-4">
            <Select
              aria-label="Rows per page"
              className="h-8 w-32"
              value={String(pagination.pageSize)}
              onValueChange={(size) => table.setPageSize(Number(size))}
              options={[...new Set([...PAGE_SIZES, pageSize])]
                .sort((a, b) => a - b)
                .map((size) => ({ value: String(size), label: `${size} per page` }))}
            />
            <Pagination
              page={pagination.pageIndex + 1}
              pageCount={table.getPageCount()}
              onPageChange={(page) => table.setPageIndex(page - 1)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
