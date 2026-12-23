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
| `data-table` | Lists with search, sorting, paging, bulk actions | `label`, `rows`, `columns: { id, header, cell, sortValue?, align? }[]`, `rowId`, `searchText`, `selectionActions`, `loading`, `empty`, `toolbar` |
| `stat-grid` | Key figures | `stats: { label, value, change?: { text, direction }, detail? }[]` |
| `command-palette` | Ctrl+K menu | `open`, `onOpenChange`, `groups: { label, items }[]` |
| `sign-in` | Sign-in form | `onSubmit` (throw to show a message), `forgotPasswordHref`, `providers`, `footer` |
| `pricing` | Plans with a monthly or yearly switch | `title`, `plans`, `currency`, `locale`, `onSelect` |
| `settings-form` | A settings page to adapt | `initial`, `timezones`, `onSave` |
| `onboarding` | Workspace setup in steps | `onComplete`, `onOpenWorkspace` |
| `checkout` | Contact, delivery, payment | `lines`, `countries`, `deliveryOptions`, `currency`, `payment`, `onPlaceOrder` |
| `flow-frame` | The frame for your own flows | `flow`, `title`, `description`, `submitLabel`, `complete`, children |

`data-table` works on rows already in the browser. For large data sets, page on the server and use `Table` with `Pagination`.

`checkout` never handles card numbers. Pass your payment provider's hosted fields (such as Stripe Elements) as `payment`.

**Taking over one component:** `npx shadcn@latest add @quoin/button` copies its source. Import that copy instead of the package's. Do this only when `className` and variants can't do the job, because the copy stops getting updates.

**Colours only**, for an existing shadcn/ui project: `@quoin/theme-quarry`, `-moss`, `-mono` or `-plum`.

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
