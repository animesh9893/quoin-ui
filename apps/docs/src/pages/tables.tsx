import { Badge, Button, useToast } from "@animesh9893/quoin-react";
import { useCallback, useRef, useState } from "react";
import { DataTable, dataTableColumns, type DataTableQuery } from "registry/blocks/data-table";
import { lots, type Lot, type LotStatus } from "../data";
import { Code, PageHeader, Showcase } from "../parts";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US");
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const tone = { Roasting: "primary", Resting: "warning", Shipped: "success", Held: "destructive" } as const;

const column = dataTableColumns<Lot>();
const columns = column.columns([
  column.accessor("id", {
    header: "Lot",
    size: 120,
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
    footer: "Total",
  }),
  column.accessor("farm", { header: "Farm", size: 190 }),
  column.accessor("origin", { header: "Origin", size: 140, meta: { filter: "set" } }),
  column.accessor("status", {
    header: "Status",
    size: 130,
    meta: { filter: "set" },
    cell: ({ getValue }) => <Badge tone={tone[getValue<LotStatus>()]}>{getValue()}</Badge>,
  }),
  column.accessor("roasted", {
    header: "Roasted",
    size: 140,
    meta: { filter: "date" },
    cell: ({ getValue }) => date.format(new Date(getValue())),
  }),
  column.accessor("score", { header: "Score", size: 100, meta: { align: "end" }, cell: ({ getValue }) => getValue().toFixed(1) }),
  column.accessor("weight", {
    header: "Weight",
    size: 120,
    meta: { align: "end" },
    cell: ({ getValue }) => `${whole.format(getValue())} kg`,
    footer: ({ table }) =>
      `${whole.format(table.getPrePaginatedRowModel().rows.reduce((sum, row) => sum + row.original.weight, 0))} kg`,
  }),
  column.accessor("price", { header: "Per kg", size: 110, meta: { align: "end" }, cell: ({ getValue }) => money.format(getValue()) }),
  column.accessor((lot) => lot.weight * lot.price, {
    id: "value",
    header: "Value",
    size: 150,
    meta: { align: "end" },
    cell: ({ getValue }) => money.format(getValue()),
    footer: ({ table }) =>
      money.format(
        table.getPrePaginatedRowModel().rows.reduce((sum, row) => sum + row.original.weight * row.original.price, 0),
      ),
  }),
]);

/** Stands in for a real API: it sorts, searches and pages, then answers after a short delay. */
async function fetchLots({ search, sorting, filters, pageIndex, pageSize }: DataTableQuery) {
  await new Promise((resolve) => setTimeout(resolve, 450));
  const needle = search.toLowerCase();
  const status = filters.find((f) => f.id === "status")?.value as string[] | undefined;
  const found = lots.filter(
    (lot) => `${lot.id} ${lot.farm}`.toLowerCase().includes(needle) && (!status || status.includes(lot.status)),
  );
  const sort = sorting[0];
  if (sort) {
    const key = sort.id as "id" | "farm" | "status" | "weight";
    const sign = sort.desc ? -1 : 1;
    found.sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
  }
  return { rows: found.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize), total: found.length };
}

const serverColumns = column.columns([
  column.accessor("id", { header: "Lot", size: 120, meta: { filter: false } }),
  column.accessor("farm", { header: "Farm", size: 220, meta: { filter: false } }),
  column.accessor("status", {
    header: "Status",
    size: 140,
    meta: { filter: "set", options: Object.keys(tone) },
    cell: ({ getValue }) => <Badge tone={tone[getValue<LotStatus>()]}>{getValue()}</Badge>,
  }),
  column.accessor("weight", {
    header: "Weight",
    size: 120,
    meta: { align: "end", filter: false },
    cell: ({ getValue }) => `${whole.format(getValue())} kg`,
  }),
]);

function ServerTable() {
  const [page, setPage] = useState<{ rows: Lot[]; total: number }>({ rows: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);
  const load = useCallback(async (query: DataTableQuery) => {
    const request = ++latest.current;
    setLoading(true);
    const result = await fetchLots(query);
    if (request !== latest.current) return; // A newer request is on its way.
    setPage(result);
    setLoading(false);
  }, []);
  return (
    <DataTable
      label="Lots from a server"
      data={page.rows}
      columns={serverColumns}
      getRowId={(lot) => lot.id}
      pageSize={10}
      loading={loading}
      searchPlaceholder="Search lots"
      server={{ rowCount: page.total, onQueryChange: load }}
    />
  );
}

export function TablesPage() {
  const toast = useToast();
  return (
    <>
      <PageHeader title="Tables">
        Built on TanStack Table. Drag a header to move it, drag its edge to resize, or open its menu to pin, hide and
        filter.
      </PageHeader>

      <Showcase
        title="Ten thousand rows"
        description="Only the rows on screen are drawn. Shift-click checkboxes to select a range, or headers to sort by several columns."
        item="data-table"
      >
        <DataTable
          label="Coffee lots"
          data={lots}
          columns={columns}
          getRowId={(lot) => lot.id}
          searchPlaceholder="Search lots"
          defaultDensity="compact"
          columnLines
          exportName="coffee-lots"
          initialState={{ columnPinning: { start: ["id"], end: [] } }}
          selectionActions={(rows, clear) => (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toast.show({ title: `${whole.format(rows.length)} lots marked as shipped`, tone: "success" });
                clear();
              }}
            >
              Mark as shipped
            </Button>
          )}
        />
      </Showcase>

      <Showcase title="Rows from a server" description="Search, sorting, filters and paging are sent to your API.">
        <ServerTable />
      </Showcase>

      <Showcase title="In your code">
        <Code>{`const column = dataTableColumns<Lot>();
const columns = column.columns([
  column.accessor("farm", { header: "Farm" }),
  column.accessor("status", { header: "Status", meta: { filter: "set" } }),
  column.accessor("weight", { header: "Weight", meta: { align: "end" } }),
]);

<DataTable
  label="Coffee lots"
  data={lots}
  columns={columns}
  getRowId={(lot) => lot.id}
  searchPlaceholder="Search lots"
/>`}</Code>
      </Showcase>
    </>
  );
}
