import { Badge, Button, useToast } from "@animesh9893/quoin-react";
import { Bell, FileText, Home, Users } from "lucide-react";
import { useState } from "react";
import { AppShell } from "registry/blocks/app-shell";
import { DataTable, dataTableColumns } from "registry/blocks/data-table";
import { Pricing } from "registry/blocks/pricing";
import { SettingsForm } from "registry/blocks/settings-form";
import { SignIn } from "registry/blocks/sign-in";
import { StatGrid } from "registry/blocks/stat-grid";
import { TabBar } from "registry/blocks/tab-bar";
import { invoices as allInvoices, type Invoice } from "../data";
import { PageHeader, Showcase } from "../parts";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const tone = { Paid: "success", Pending: "warning", Overdue: "destructive" } as const;

const column = dataTableColumns<Invoice>();
const columns = column.columns([
  column.accessor("id", { header: "Invoice", cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> }),
  column.accessor("customer", { header: "Customer" }),
  column.accessor("status", {
    header: "Status",
    meta: { filter: "set" },
    cell: ({ row }) => <Badge tone={tone[row.original.status]}>{row.original.status}</Badge>,
  }),
  column.accessor("due", { header: "Due", meta: { filter: "date" }, cell: ({ getValue }) => date.format(new Date(getValue())) }),
  column.accessor("amount", { header: "Amount", meta: { align: "end" }, cell: ({ getValue }) => money.format(getValue()) }),
]);

export function BlocksPage() {
  const toast = useToast();
  const [invoices, setInvoices] = useState(allInvoices);
  const [section, setSection] = useState("home");
  return (
    <>
      <PageHeader title="Blocks">
        Whole sections of a page, copied into your project so you can change anything. They run on the same components.
      </PageHeader>

      <Showcase title="Data table" description="Search, sort, filter, select and page through rows. See Tables for larger data." item="data-table">
        <DataTable
          label="Invoices"
          data={invoices}
          columns={columns}
          getRowId={(r) => r.id}
          searchPlaceholder="Search invoices"
          pageSize={10}
          toolbar={
            invoices.length < allInvoices.length && (
              <Button variant="outline" size="sm" onClick={() => setInvoices(allInvoices)}>
                Restore all
              </Button>
            )
          }
          selectionActions={(rows, clear) => (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const gone = new Set(rows.map((r) => r.id));
                const before = invoices;
                setInvoices(invoices.filter((r) => !gone.has(r.id)));
                clear();
                toast.show({
                  title: `${rows.length} archived`,
                  action: { label: "Undo", onClick: () => setInvoices(before) },
                });
              }}
            >
              Archive
            </Button>
          )}
        />
      </Showcase>

      <Showcase title="Stats" item="stat-grid">
        <StatGrid
          stats={[
            { label: "Revenue", value: "$48,210", change: { text: "+12%", direction: "better" }, detail: "Compared with November" },
            { label: "Refunds", value: "31", change: { text: "+9", direction: "worse" }, detail: "Mostly late deliveries" },
            { label: "Active customers", value: "1,204", change: { text: "No change", direction: "same" } },
          ]}
        />
      </Showcase>

      <Showcase title="Compact stats and tab bar" description="A slim strip of figures, and a phone's bottom navigation." item="tab-bar">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
          <StatGrid
            size="compact"
            stats={[
              { label: "Run today", value: "1,284" },
              { label: "Failed", value: "3", tone: "destructive" },
              { label: "Queued", value: "17" },
            ]}
          />
          <TabBar
            activeId="home"
            onNavigate={() => {}}
            items={[
              { id: "home", label: "Home", href: "#", icon: <Home /> },
              { id: "people", label: "People", href: "#", icon: <Users /> },
              { id: "alerts", label: "Alerts", href: "#", icon: <Bell />, count: 3 },
            ]}
          />
        </div>
      </Showcase>

      <Showcase title="App shell" description="The sidebar becomes a sheet on small screens." item="app-shell">
        <div className="flex h-80 flex-col overflow-hidden rounded-2xl shadow-card *:flex-1">
          <AppShell
            brand={<span className="font-semibold">Harbour</span>}
            activeId={section}
            onNavigate={(item) => setSection(item.id)}
            nav={[
              { id: "home", label: "Home", href: "#", icon: <Home /> },
              { id: "invoices", label: "Invoices", href: "#", icon: <FileText />, badge: <Badge>4</Badge> },
              { id: "team", label: "Team", href: "#", icon: <Users /> },
            ]}
            header={<span className="text-sm font-medium capitalize">{section}</span>}
            actions={<Button size="sm">New invoice</Button>}
          >
            <p className="text-sm text-muted-foreground">Your page goes here.</p>
          </AppShell>
        </div>
      </Showcase>

      <Showcase title="Sign in" description="Any password works here except “wrong”." item="sign-in">
        <div className="rounded-2xl bg-card px-5 py-12 shadow-card">
        <SignIn
          forgotPasswordHref="#blocks"
          onSubmit={async ({ password }) => {
            await wait(900);
            if (password === "wrong") throw new Error("That email and password don't match.");
            toast.show({ title: "Signed in", tone: "success" });
          }}
          providers={<Button variant="outline">Continue with single sign-on</Button>}
        />
        </div>
      </Showcase>

      <Showcase title="Pricing" item="pricing">
        <Pricing
          title="Three plans, cancel any time"
          onSelect={(plan, interval) => toast.show({ title: `${plan.name}, billed ${interval}` })}
          plans={[
            { id: "solo", name: "Solo", description: "For one person", price: { monthly: 12, yearly: 9 }, features: ["Unlimited projects", "7-day history"] },
            { id: "team", name: "Team", description: "For up to 20 people", price: { monthly: 32, yearly: 26 }, features: ["Everything in Solo", "Shared workspaces", "90-day history"], recommended: true },
            { id: "company", name: "Company", description: "For larger teams", price: { monthly: 90, yearly: 75 }, features: ["Everything in Team", "Single sign-on", "Audit log"] },
          ]}
        />
      </Showcase>

      <Showcase title="Settings form" description="Save stays off until something changes." item="settings-form">
        <SettingsForm
          initial={{ name: "Ada Lovelace", bio: "", timezone: "utc", weeklyDigest: true }}
          timezones={[
            { value: "utc", label: "UTC" },
            { value: "ist", label: "Kolkata, UTC+5:30" },
            { value: "est", label: "New York, UTC−5" },
          ]}
          onSave={() => wait(900)}
        />
      </Showcase>
    </>
  );
}
