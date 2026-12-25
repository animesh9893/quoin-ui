import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  BarChart,
  Breadcrumbs,
  Button,
  ButtonLink,
  Checkbox,
  Combobox,
  ConfirmDialog,
  CopyButton,
  DescriptionList,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  EmptyState,
  Field,
  Input,
  Kbd,
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Pagination,
  Panel,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  RadioGroup,
  Section,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Stepper,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  Textarea,
  Tooltip,
  useToast,
} from "@animesh9893/quoin-react";
import { Archive, Copy, Inbox, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { countries } from "../data";
import { PageHeader, Specimen } from "../parts";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const row = "flex flex-wrap items-center gap-3";

function Buttons() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <div className={row}>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
      </div>
      <div className={row}>
        <Button size="sm">Small</Button>
        <Button>
          <Plus /> With icon
        </Button>
        <Button size="lg">Large</Button>
        <Tooltip content="Edit">
          <Button variant="outline" size="icon" aria-label="Edit">
            <Pencil />
          </Button>
        </Tooltip>
        <Button
          loading={loading}
          onClick={async () => {
            setLoading(true);
            await wait(1500);
            setLoading(false);
          }}
        >
          Click to load
        </Button>
        <Button disabled>Disabled</Button>
        <ButtonLink href="#components" variant="ghost">
          A real link
        </ButtonLink>
      </div>
    </div>
  );
}

function FormControls() {
  const [country, setCountry] = useState<string | null>("pt");
  const [volume, setVolume] = useState(40);
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Field label="Email" description="We only use this for receipts.">
        <Input type="email" placeholder="name@company.com" />
      </Field>
      <Field label="Username" error="That name is taken">
        <Input defaultValue="sam" />
      </Field>
      <Field label="Role">
        <Select
          defaultValue="editor"
          options={[
            { value: "viewer", label: "Viewer" },
            { value: "editor", label: "Editor" },
            { value: "owner", label: "Owner", disabled: true },
          ]}
        />
      </Field>
      <Field label="Country">
        <Combobox options={countries} value={country} onValueChange={setCountry} />
      </Field>
      <Field label="Notes" className="sm:col-span-2">
        <Textarea rows={3} />
      </Field>
      <div className="flex flex-col gap-4">
        <Field layout="inline" label="Remember this device">
          <Checkbox defaultChecked />
        </Field>
        <Field layout="inline" label="Two-step sign-in" description="Ask for a code on new devices.">
          <Switch defaultChecked />
        </Field>
        <Field layout="inline" label="Beta features" disabled>
          <Switch />
        </Field>
      </div>
      <div className="flex flex-col gap-5">
        <Slider label="Volume" value={volume} onValueChange={setVolume} formatValue={(v) => `${v}%`} />
        <RadioGroup
          label="Contact by"
          defaultValue="email"
          options={[
            { value: "email", label: "Email" },
            { value: "phone", label: "Phone", description: "Weekdays only" },
          ]}
        />
      </div>
    </div>
  );
}

function Overlays() {
  const toast = useToast();
  return (
    <div className={row}>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Dialog</DialogTrigger>
        <DialogContent
          title="Rename project"
          description="Links to the project keep working."
          footer={
            <>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Rename</DialogClose>
            </>
          }
        >
          <Field label="Name">
            <Input defaultValue="Harbour" />
          </Field>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Side sheet</DialogTrigger>
        <DialogContent side="right" title="Filters" description="Applied as you change them.">
          <Field label="Status">
            <Select defaultValue="open" options={[{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }]} />
          </Field>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        trigger={<Button variant="outline">Confirm</Button>}
        title="Delete Harbour?"
        description="This removes 48 files for everyone. It cannot be undone."
        confirmLabel="Delete project"
        confirmText="harbour"
        onConfirm={async () => {
          await wait(900);
          toast.show({ title: "Project deleted" });
        }}
      />
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Popover</PopoverTrigger>
        <PopoverContent title="Storage">
          <Progress label="4.1 of 10 GB used" value={41} showLabel />
        </PopoverContent>
      </Popover>
      <Menu>
        <MenuTrigger render={<Button variant="outline" size="icon" aria-label="More actions" />}>
          <MoreHorizontal />
        </MenuTrigger>
        <MenuContent>
          <MenuGroup label="Project">
            <MenuItem icon={<Copy />} shortcut="D">
              Duplicate
            </MenuItem>
            <MenuItem icon={<Archive />}>Archive</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem icon={<Trash2 />} destructive>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <Button
        variant="outline"
        onClick={() =>
          toast.show({
            title: "Message archived",
            tone: "success",
            action: { label: "Undo", onClick: () => toast.show({ title: "Message restored" }) },
          })
        }
      >
        Toast
      </Button>
    </div>
  );
}

function Navigation() {
  const [page, setPage] = useState(2);
  const [view, setView] = useState<"list" | "board">("list");
  return (
    <div className="flex flex-col gap-8">
      <Breadcrumbs items={[<a href="#components">Projects</a>, <a href="#components">Harbour</a>, "Settings"]} />
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="activity">Activity</TabsTab>
          <TabsTab value="billing">Billing</TabsTab>
        </TabsList>
        <TabsPanel value="overview">Arrow keys move between tabs.</TabsPanel>
        <TabsPanel value="activity">Three changes this week.</TabsPanel>
        <TabsPanel value="billing">Next invoice on 1 March.</TabsPanel>
      </Tabs>
      <Stepper
        current={1}
        steps={[
          { id: "a", label: "Details" },
          { id: "b", label: "Delivery" },
          { id: "c", label: "Payment" },
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SegmentedControl
          label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: "list", label: "List" },
            { value: "board", label: "Board" },
          ]}
        />
        <Pagination page={page} pageCount={5} onPageChange={setPage} />
      </div>
    </div>
  );
}

function Status() {
  return (
    <div className="flex flex-col gap-3">
      <Alert title="Scheduled maintenance">Exports pause on Sunday from 02:00 to 03:00 UTC.</Alert>
      <Alert tone="warning" title="Your trial ends in 3 days" actions={<Button size="sm">Choose a plan</Button>}>
        Projects become read-only after that.
      </Alert>
      <Alert tone="destructive" title="Payment failed">
        Your bank declined the charge. Try another card.
      </Alert>
    </div>
  );
}

function UploadProgress() {
  const [value, setValue] = useState(64);
  return (
    <div className="flex flex-col gap-4">
      <Progress label="Uploading 12 files" value={value} showLabel />
      <div className={row}>
        <Button size="sm" variant="outline" onClick={() => setValue(value >= 100 ? 8 : Math.min(100, value + 18))}>
          {value >= 100 ? "Start again" : "Upload more"}
        </Button>
        <Spinner label="Loading" className="text-signal" />
      </div>
    </div>
  );
}

const hours = Array.from({ length: 24 }, (_, hour) => ({
  label: `${String(hour).padStart(2, "0")}:00`,
  value: [18, 14, 12, 9, 11, 16, 27, 38, 46, 52, 49, 55, 61, 66, 70, 63, 57, 50, 42, 36, 31, 29, 27, 33][hour]!,
  highlight: hour === 23,
}));

const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, day) => ({
  label,
  value: [[42, 2], [51, 1], [47, 6], [58, 0], [63, 3], [22, 1], [18, 0]][day]!,
}));

export function ComponentsPage() {
  return (
    <>
      <PageHeader title="Components">
        Press them. Keyboard and screen reader behaviour comes from Base UI, and any Tailwind class you pass wins over the
        built-in ones.
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-6">
        <Specimen title="Buttons" item="button" className="lg:col-span-4">
          <Buttons />
        </Specimen>
        <Specimen title="Overlays and toasts" item="dialog" className="lg:col-span-2">
          <Overlays />
        </Specimen>
        <Specimen title="Form controls" item="field" className="lg:col-span-4">
          <FormControls />
        </Specimen>
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Specimen title="Badges, avatars, keys" item="badge">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Badge>Draft</Badge>
                <Badge tone="primary">New</Badge>
                <Badge tone="success">Paid</Badge>
                <Badge tone="warning">Pending</Badge>
                <Badge tone="destructive">Overdue</Badge>
              </div>
              <div className={row}>
                <Avatar name="Ada Lovelace" size="lg" />
                <Avatar name="Grace Hopper" />
                <Avatar name="Alan Kay" size="sm" />
                <span className="ml-auto flex gap-1">
                  <Kbd>Ctrl</Kbd>
                  <Kbd>K</Kbd>
                </span>
              </div>
            </div>
          </Specimen>
          <Specimen title="Progress" item="progress">
            <UploadProgress />
          </Specimen>
          <Specimen title="Empty state" item="empty-state" className="flex-1">
            <EmptyState
              className="px-0 py-4"
              icon={<Inbox />}
              title="No messages"
              description="Messages from customers show up here."
              action={<Button size="sm">Share your inbox link</Button>}
            />
          </Specimen>
        </div>
        <Specimen title="Navigation" item="tabs" className="lg:col-span-3">
          <Navigation />
        </Specimen>
        <Specimen title="Alerts" item="alert" className="lg:col-span-3">
          <Status />
        </Specimen>
        <Specimen title="Bar chart" item="bar-chart" className="lg:col-span-6">
          <div className="grid gap-8 md:grid-cols-2">
            <BarChart label="Runs per hour" data={hours} />
            <BarChart
              label="Runs per day"
              data={week}
              series={[{ label: "Succeeded", tone: "success" }, { label: "Failed", tone: "destructive" }]}
            />
          </div>
        </Specimen>
        <Specimen title="Page parts" item="page-header" className="lg:col-span-6">
          <div className="flex flex-col gap-6">
            <Section
              title="Nightly export"
              description="Runs at 02:00 UTC"
              actions={<CopyButton value="job_8Fq2" label="Copy ID" />}
            >
              <DescriptionList
                items={[
                  { label: "Status", value: <Badge tone="primary" dot>Running</Badge> },
                  { label: "Owner", value: "Ada Lovelace" },
                  { label: "Last run", value: "2 minutes ago" },
                  { label: "Median duration", value: "3.4 s" },
                ]}
              />
            </Section>
            <Panel title="Notes" actions={<Button size="sm" variant="outline">Add note</Button>}>
              <Text variant="small" muted>The storage key was renewed on Monday.</Text>
            </Panel>
          </div>
        </Specimen>
        <Specimen title="Accordion" item="accordion" className="lg:col-span-3">
          <Accordion
            defaultOpen={["a"]}
            items={[
              { id: "a", title: "When will I be charged?", content: "On the first day of each billing period." },
              { id: "b", title: "Can I cancel?", content: "Yes, at any time. You keep access until the period ends." },
              { id: "c", title: "Do you offer refunds?", content: "Within 14 days, no questions asked." },
            ]}
          />
        </Specimen>
        <Specimen title="Loading" item="skeleton" className="lg:col-span-3">
          <div className="flex items-start gap-4">
            <Skeleton className="size-12 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2.5">
              <Skeleton className="w-1/2" />
              <Skeleton />
              <Skeleton className="w-4/5" />
            </div>
          </div>
        </Specimen>
      </div>
    </>
  );
}
