import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  ButtonLink,
  Checkbox,
  Combobox,
  ConfirmDialog,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  RadioGroup,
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
} from "@quoin-ui/react";
import { Archive, Copy, Inbox, Info, MoreHorizontal, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { countries } from "../data";
import { Example, PageHeader } from "../parts";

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
    <div className="grid gap-6 md:grid-cols-2">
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
      <Field label="Notes" className="md:col-span-2">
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

export function ComponentsPage() {
  return (
    <>
      <PageHeader title="Components">
        Keyboard and screen reader behaviour comes from Base UI. Styling is Tailwind classes you can override with
        className.
      </PageHeader>
      <Example title="Buttons" install="button">
        <Buttons />
      </Example>
      <Example title="Form controls" description="Field connects the label, help text and error to any control inside it." install="field">
        <FormControls />
      </Example>
      <Example title="Overlays and feedback" install="dialog">
        <Overlays />
      </Example>
      <Example title="Navigation" install="tabs">
        <Navigation />
      </Example>
      <Example title="Status" install="alert">
        <div className="flex flex-col gap-4">
          <Alert icon={<Info />} title="Scheduled maintenance">
            Exports pause on Sunday from 02:00 to 03:00 UTC.
          </Alert>
          <Alert tone="warning" icon={<TriangleAlert />} title="Your trial ends in 3 days" actions={<Button size="sm">Choose a plan</Button>}>
            Projects become read-only after that.
          </Alert>
          <Alert tone="destructive" title="Payment failed">
            Your bank declined the charge. Try another card.
          </Alert>
          <div className={row}>
            <Badge>Draft</Badge>
            <Badge tone="primary">New</Badge>
            <Badge tone="success">Paid</Badge>
            <Badge tone="warning">Pending</Badge>
            <Badge tone="destructive">Overdue</Badge>
            <Spinner label="Loading" />
            <Kbd>Esc</Kbd>
            <Avatar name="Ada Lovelace" />
            <Avatar name="Grace Hopper" size="sm" />
          </div>
          <Progress label="Uploading 12 files" value={64} showLabel />
        </div>
      </Example>
      <Example title="Content" install="accordion">
        <div className="grid items-start gap-8 md:grid-cols-2">
          <Accordion
            defaultOpen={["a"]}
            items={[
              { id: "a", title: "When will I be charged?", content: "On the first day of each billing period." },
              { id: "b", title: "Can I cancel?", content: "Yes, at any time. You keep access until the period ends." },
            ]}
          />
          <EmptyState
            icon={<Inbox />}
            title="No messages"
            description="Messages from customers show up here."
            action={<Button size="sm">Share your inbox link</Button>}
          />
          <div className="flex flex-col gap-2">
            <Skeleton className="w-1/2" />
            <Skeleton />
            <Skeleton className="w-5/6" />
          </div>
          <div className="flex flex-col gap-1">
            <Text variant="title">Title</Text>
            <Text variant="heading">Heading</Text>
            <Text>Body text</Text>
            <Text variant="small" muted>
              Small, muted text
            </Text>
          </div>
        </div>
      </Example>
    </>
  );
}
