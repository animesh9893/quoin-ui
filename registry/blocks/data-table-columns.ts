import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  type Column,
  type FilterFn,
  type ReactTable,
  type RowData,
  type TableOptions,
} from "@tanstack/react-table";

export type FilterKind = "text" | "number" | "date" | "set";

export interface DataTableColumnMeta {
  /** Name used in menus, the column list and CSV. Needed when `header` is not plain text. */
  label?: string;
  align?: "start" | "end";
  /** Defaults to text, number or date, judged from the data. `set` is a checklist of values; `false` turns it off. */
  filter?: FilterKind | false;
  /** Choices for a `set` filter. Only needed with `server`, where the browser does not have every row. */
  options?: ReadonlyArray<string>;
}

/** Every feature the table uses. Remove what a project does not need, and it leaves the bundle too. */
export const dataTableFeatures = tableFeatures({
  columnMeta: metaHelper<DataTableColumnMeta>(),
  columnVisibilityFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnResizingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  columnFacetingFeature,
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
    basic: sortFn_basic,
  },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableInstance<Row extends RowData> = ReactTable<DataTableFeatures, Row>;
export type DataTableColumn<Row extends RowData> = Column<DataTableFeatures, Row, unknown>;
export type DataTableColumns<Row extends RowData> = TableOptions<DataTableFeatures, Row>["columns"];

/** TanStack's column helper, typed for this table: `const column = dataTableColumns<Invoice>()`. */
export const dataTableColumns = <Row extends RowData>() => createColumnHelper<DataTableFeatures, Row>();

/** `undefined` ends mean "no limit". Dates are `YYYY-MM-DD`, as date inputs give them. */
export interface RangeFilter<Value> {
  from?: Value;
  to?: Value;
}
export type FilterValue = string | string[] | RangeFilter<number> | RangeFilter<string>;

const pad = (part: number) => String(part).padStart(2, "0");
const toDay = (value: unknown) =>
  value instanceof Date
    ? `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
    : String(value).slice(0, 10);

/** One rule for every filter kind, chosen by the shape of the filter value. */
export const matchesFilter: FilterFn<any, any> = (row, columnId, filter: FilterValue) => {
  const value = row.getValue<unknown>(columnId);
  if (Array.isArray(filter)) return filter.includes(String(value ?? ""));
  if (typeof filter === "string") return String(value ?? "").toLowerCase().includes(filter.trim().toLowerCase());
  if (value === null || value === undefined || value === "") return false;
  const { from, to } = filter;
  const comparable = typeof (from ?? to) === "number" ? Number(value) : toDay(value);
  return (from === undefined || comparable >= from) && (to === undefined || comparable <= to);
};

export function columnLabel<Row extends RowData>({ id, columnDef }: DataTableColumn<Row>): string {
  return columnDef.meta?.label ?? (typeof columnDef.header === "string" ? columnDef.header : id);
}

export function filterKind<Row extends RowData>(
  table: DataTableInstance<Row>,
  column: DataTableColumn<Row>,
): FilterKind | null {
  const chosen = column.columnDef.meta?.filter;
  if (chosen === false || !column.getCanFilter()) return null;
  if (chosen) return chosen;
  const sample = table
    .getCoreRowModel()
    .rows.slice(0, 50)
    .map((row) => row.getValue<unknown>(column.id))
    .find((value) => value !== null && value !== undefined);
  return typeof sample === "number" ? "number" : sample instanceof Date ? "date" : "text";
}

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = value instanceof Date ? value.toISOString() : String(value);
  // Spreadsheets run text that starts like a formula, so mark it as plain text.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** The rows and columns as shown: filtered, sorted and in order, across all pages. */
export function toCsv<Row extends RowData>(table: DataTableInstance<Row>): string {
  const columns = table.getVisibleLeafColumns().filter((column) => column.accessorFn);
  const lines = [
    columns.map((column) => csvCell(columnLabel(column))),
    ...table.getPrePaginatedRowModel().rows.map((row) => columns.map((column) => csvCell(row.getValue(column.id)))),
  ];
  return lines.map((line) => line.join(",")).join("\r\n");
}
