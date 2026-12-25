# Blocks and flows

Registry items are copied into the project, so edit them freely. They need `components.json` with the `@quoin` registry (see SKILL.md, step 5).

```bash
npx shadcn@latest add @quoin/data-table @quoin/sign-in --yes
```

The command prints where each file went, usually `components/`. Read the copied file for its exact props before using it. If a file exists already, don't pass `--overwrite` without checking for local changes.

The CLI may add a `@custom-variant dark` line and an `@theme inline` block to the stylesheet. Both are harmless.

| Item | Use it for | Main props |
|---|---|---|
| `app-shell` | Sidebar layout for a signed-in app | `brand`, `nav: { id, label, href, icon, badge? }[]`, `activeId`, `onNavigate`, `header`, `actions`, `sidebarFooter` |
| `data-table` | Any list with more than a few rows. See [Data table](#data-table) | `label`, `data`, `columns`, `getRowId`, `pageSize`, `selectionActions`, `server` |
| `stat-grid` | Key figures | `stats: { label, value, change?: { text, direction }, detail?, tone? }[]`, `size`: `compact` |
| `tab-bar` | A phone app's bottom navigation | `items: { id, label, href, icon, count? }[]`, `activeId`, `onNavigate` |
| `command-palette` | Ctrl+K menu | `open`, `onOpenChange`, `groups: { label, items }[]` |
| `sign-in` | Sign-in form | `onSubmit` (throw to show a message), `forgotPasswordHref`, `providers`, `footer` |
| `pricing` | Plans with a monthly or yearly switch | `title`, `plans`, `currency`, `locale`, `onSelect` |
| `settings-form` | A settings page to adapt | `initial`, `timezones`, `onSave` |
| `onboarding` | Workspace setup in steps | `onComplete`, `onOpenWorkspace` |
| `checkout` | Contact, delivery, payment | `lines`, `countries`, `deliveryOptions`, `currency`, `payment`, `reassurance?`, `onPlaceOrder` |
| `action-bar` | Submit, approve and deny buttons: full width at the bottom of a phone, after the content on wider screens | children (the buttons), `className`. Put it last in a `flex flex-1 flex-col` column inside a `@container`, and set `--page-x` to the page's side padding |
| `swipe-deck` | Decide on one thing at a time, by button, swipe or arrow key | `items`, `getId`, `renderItem`, `labels: { yes, no }`, `onDecide`, `onUndo`, `empty` |
| `question-form` | Questions only a person can answer, with optional drafts | `questions: { id, label, kind, options?, required?, reason?, canDraft? }[]`, `submitLabel`, `onSubmit`, `onDraft` |
| `live-handoff` | A person takes over a live session for a moment | `title`, `description`, `expiresAt`, children (the session), `onDone`, `onCancel`, `onRestart` |
| `activity-timeline` | Where something stands | `label`, `events: { id, title, detail?, time?, state? }[]` |
| `inbox-list` | Messages, alerts and requests by urgency | `sections: { label, items }[]`, `onOpen`, `heldBack` |
| `approval-request` | A yes or no before something runs | `requester`, `action`, `details`, `risk`: `reads`, `changes`, `deletes`. `expires`, `outcome`, `onDecide` |
| `attention-list` | Problems, at the top of a dashboard | `items: { id, title, detail, severity, action }[]`, `allClear` |
| `log-viewer` | A run's log, following live | `label`, `lines: { id, time, level, text }[]`, `live` |
| `video-steps` | A video with a transcript, chapters or recorded steps | All `VideoPlayer` props, `steps: { id, time, label, detail?, tone? }[]`, `stepsLabel` |
| `video-library` | Choosing a video | `title`, `videos: { id, title, href, duration, watched?, poster?, detail? }[]`, `onOpen` |
| `wireframe` | Drawing a journey before building it: `JourneyBoard`, `PhoneFrame`, `BrowserFrame` | `title`, `goal`, `screens` |
| `flow-frame` | The frame for your own flows | `flow`, `title`, `description`, `submitLabel`, `complete`, children |

For which of these to combine for a product, see [journeys.md](journeys.md).

`checkout` never handles card numbers. Pass your payment provider's hosted fields (such as Stripe Elements) as `payment`.

**Taking over one component:** `npx shadcn@latest add @quoin/button` copies its source. Import that copy instead of the package's. Do this only when `className` and variants can't do the job, because the copy stops getting updates.

**Colours only**, for an existing shadcn/ui project: `@quoin/theme-quarry`, `-moss`, `-mono` or `-plum`.

## Data table

Built on **TanStack Table v9** and TanStack Virtual. Sorting (Shift-click for several), search, column filters, resizing, reordering, pinning, hiding, row height, Shift-click selection and CSV download are built in.

v9 differs from the v8 examples found online: there is no `useReactTable` or `getCoreRowModel()`, and pinning uses `start` and `end` instead of `left` and `right`. Don't paste v8 code. The full API is documented in `node_modules/@tanstack/table-core/skills`.

```tsx
import { Badge, Button } from "@animesh9893/quoin-react";
import { DataTable, dataTableColumns } from "@/components/data-table";

interface Order {
  id: string;
  customer: string;
  status: "Paid" | "Pending";
  placed: string;
  total: number;
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Outside the component, so the table is not rebuilt on every render.
const column = dataTableColumns<Order>();
const columns = column.columns([
  column.accessor("id", { header: "Order", size: 120 }),
  column.accessor("customer", { header: "Customer" }),
  column.accessor("status", {
    header: "Status",
    meta: { filter: "set" },
    cell: ({ row }) => <Badge tone={row.original.status === "Paid" ? "success" : "warning"}>{row.original.status}</Badge>,
  }),
  column.accessor("placed", { header: "Placed", meta: { filter: "date" } }),
  column.accessor("total", { header: "Total", meta: { align: "end" }, cell: ({ getValue }) => money.format(getValue()) }),
]);

export function Orders({ orders, onArchive }: { orders: Order[]; onArchive: (ids: string[]) => void }) {
  return (
    <DataTable
      label="Orders"
      data={orders}
      columns={columns}
      getRowId={(order) => order.id}
      searchPlaceholder="Search orders"
      initialState={{ sorting: [{ id: "placed", desc: true }], columnPinning: { start: ["id"], end: [] } }}
      selectionActions={(rows, clear) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onArchive(rows.map((order) => order.id));
            clear();
          }}
        >
          Archive
        </Button>
      )}
    />
  );
}
```

- **Accessors return plain values** (strings, numbers, dates); format them in `cell`. Sorting, search, filters and CSV use the plain value.
- **Paging:** leave out `pageSize` and all rows scroll, with only the visible ones drawn. That is fine for tens of thousands. Set `pageSize` for pages.
- **`meta`:** `align: "end"` for numbers. `filter`: `text`, `number`, `date`, `set` (a checklist) or `false`; text, number and `Date` values are detected. `label` when `header` isn't plain text.
- **Look:** `defaultDensity` (`compact`, `default`, `relaxed`), `columnLines` for a spreadsheet feel, `maxHeight`.
- **Totals:** give columns a `footer`. Use `table.getPrePaginatedRowModel().rows` to total the filtered rows.
- **`exportName`** adds the CSV button.
- **Server data:** set `pageSize` and `server={{ rowCount, onQueryChange }}`. `onQueryChange` gets `{ search, sorting, filters, pageIndex, pageSize }` at the start and after each change, already debounced. Fetch, then pass the page as `data`. Ignore answers to older requests. `set` filters need `meta.options`. Selection only gives you rows on the loaded page.
- Filter values are a string (text), `string[]` (set) or `{ from?, to? }` (number and date).

Not included: editing cells, grouping rows, and moving between cells with arrow keys. TanStack has features for grouping and cell selection; add them in `data-table-columns.ts`.

For a small static table, use the `Table` component instead.

## Your own multi-step flow

`useFlow` handles position, validation, branching, retries and resuming, with no UI of its own. It comes from `@animesh9893/quoin-core/react`; install `@animesh9893/quoin-core` directly if you import it.

```bash
npx shadcn@latest add @quoin/flow-frame --yes
```

```tsx
import { useFlow } from "@animesh9893/quoin-core/react";
import { Field, Input, RadioGroup, Text } from "@animesh9893/quoin-react";
import { FlowFrame } from "@/components/flow-frame";

interface Booking {
  kind: "table" | "event";
  guests: string;
  name: string;
}

export function BookingFlow({ onBook }: { onBook: (data: Booking) => Promise<void> }) {
  const flow = useFlow<Booking>({
    initialData: { kind: "table", guests: "", name: "" },
    steps: [
      { id: "kind", label: "Type" },
      {
        id: "guests",
        label: "Guests",
        when: (data) => data.kind === "event", // the step disappears for tables
        validate: (data) => (Number(data.guests) > 0 ? {} : { guests: "Enter how many people are coming" }),
      },
      {
        id: "name",
        label: "Your name",
        validate: (data) => (data.name.trim() ? {} : { name: "Enter a name for the booking" }),
      },
    ],
    onComplete: onBook, // throw an Error to show its message and let the user retry
  });

  const titles: Record<string, string> = {
    kind: "What are you booking?",
    guests: "How many guests?",
    name: "Who is it for?",
  };

  return (
    <FlowFrame
      flow={flow}
      title={titles[flow.stepId] ?? ""}
      submitLabel="Book"
      complete={<Text variant="title">You're booked</Text>}
    >
      {flow.stepId === "kind" && (
        <RadioGroup
          label="Type of booking"
          appearance="card"
          value={flow.data.kind}
          onValueChange={(kind) => flow.setData({ kind })}
          options={[
            { value: "table", label: "A table" },
            { value: "event", label: "A private event" },
          ]}
        />
      )}
      {flow.stepId === "guests" && (
        <Field label="Guests" error={flow.errors.guests}>
          <Input inputMode="numeric" value={flow.data.guests} onChange={(e) => flow.setData({ guests: e.target.value })} />
        </Field>
      )}
      {flow.stepId === "name" && (
        <Field label="Name" error={flow.errors.name}>
          <Input value={flow.data.name} onChange={(e) => flow.setData({ name: e.target.value })} />
        </Field>
      )}
    </FlowFrame>
  );
}
```

`FlowFrame` renders the form, the stepper, and the Back and Continue buttons, so don't add your own. To let people resume later, save `flow.snapshot()` and pass it back as `resume`.
