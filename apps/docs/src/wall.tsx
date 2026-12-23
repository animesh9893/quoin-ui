import { cn } from "@animesh9893/quoin-core";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Combobox,
  Field,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Progress,
  RadioGroup,
  Select,
  Separator,
  Switch,
  useToast,
} from "@animesh9893/quoin-react";
import { ArrowRight, Copy, Minus, MoreHorizontal, Pause, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { countries } from "./data";
import { RoastDial } from "./roast-dial";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function Panel({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card className="gap-4 rounded-2xl p-5">
      {title && (
        <div className="flex h-7 items-center justify-between">
          <h2 className="font-medium">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}

function Basket() {
  const toast = useToast();
  const [quantity, setQuantity] = useState(2);
  const [paying, setPaying] = useState(false);
  const total = quantity * 18.5 + 4;
  return (
    <Panel title="Your bag">
      <div className="flex items-center gap-3">
        <span aria-hidden className="flex size-14 items-end justify-center overflow-hidden rounded-xl bg-primary shadow-solid">
          <span className="mb-1.5 h-6 w-8 rounded-sm bg-signal" />
        </span>
        <div className="flex-1 text-sm">
          <p className="font-medium">Yirgacheffe, washed</p>
          <p className="text-muted-foreground">250 g, whole bean</p>
        </div>
        <div className="flex items-center rounded-lg bg-foreground/7 p-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="size-7"
            aria-label="Remove one"
            disabled={quantity === 1}
            onClick={() => setQuantity(quantity - 1)}
          >
            <Minus />
          </Button>
          <span aria-live="polite" className="w-5 text-center text-sm font-medium tabular-nums">
            {quantity}
          </span>
          <Button variant="ghost" size="icon-sm" className="size-7" aria-label="Add one" onClick={() => setQuantity(quantity + 1)}>
            <Plus />
          </Button>
        </div>
      </div>
      <Separator />
      <dl className="grid grid-cols-2 gap-y-1.5 text-sm [&_dd]:text-right">
        <dt className="text-muted-foreground">Coffee</dt>
        <dd>{money.format(quantity * 18.5)}</dd>
        <dt className="text-muted-foreground">Delivery</dt>
        <dd>{money.format(4)}</dd>
      </dl>
      <Button
        size="lg"
        fullWidth
        loading={paying}
        onClick={async () => {
          setPaying(true);
          await wait(1100);
          setPaying(false);
          toast.show({ title: "Order placed", description: "Roasting on Thursday, with you by Saturday.", tone: "success" });
        }}
      >
        Pay {money.format(total)}
      </Button>
    </Panel>
  );
}

const people = [
  { name: "Ines Duarte", detail: "Head roaster", role: "owner" },
  { name: "Tomo Arai", detail: "Green buyer", role: "editor" },
  { name: "Ruth Okafor", detail: "Wholesale", role: "viewer" },
];

function Team() {
  const toast = useToast();
  return (
    <Panel title="Who can edit recipes">
      <ul className="flex flex-col gap-3">
        {people.map((person) => (
          <li key={person.name} className="flex items-center gap-3">
            <Avatar name={person.name} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{person.name}</p>
              <p className="truncate text-muted-foreground">{person.detail}</p>
            </div>
            <Select
              aria-label={`Role for ${person.name}`}
              defaultValue={person.role}
              onValueChange={() => toast.show({ title: `Updated ${person.name.split(" ")[0]}'s role` })}
              className="h-8 w-24"
              options={[
                { value: "owner", label: "Owner" },
                { value: "editor", label: "Editor" },
                { value: "viewer", label: "Viewer" },
              ]}
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function TastingForm() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [country, setCountry] = useState<string | null>("pt");
  return (
    <Panel title="Join a tasting">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter an email like name@company.com");
          setError(undefined);
          toast.show({ title: "You're on the list", tone: "success" });
        }}
      >
        <Field label="Email" error={error}>
          <Input type="email" value={email} placeholder="name@company.com" onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Country">
          <Combobox options={countries} value={country} onValueChange={setCountry} />
        </Field>
        <Field layout="inline" label="Bring a guest">
          <Checkbox defaultChecked />
        </Field>
        <Button type="submit" variant="outline">
          Save my seat <ArrowRight />
        </Button>
      </form>
    </Panel>
  );
}

const stages = [
  { label: "Roasted", detail: "Tuesday, 08:20", done: true },
  { label: "Rested and packed", detail: "Wednesday, 14:05", done: true },
  { label: "On the van", detail: "Arriving today by 18:00", done: false },
];

function Delivery() {
  return (
    <Panel title="Order 2216" action={<Badge tone="success">On time</Badge>}>
      <ol className="flex flex-col">
        {stages.map((stage, i) => (
          <li key={stage.label} className="relative flex gap-3 pb-5 text-sm last:pb-0">
            {i < stages.length - 1 && <span aria-hidden className="absolute bottom-0 left-[5px] top-4 w-0.5 bg-signal" />}
            <span
              aria-hidden
              className={cn(
                "relative mt-1 size-3 shrink-0 rounded-full border-2 border-signal",
                stage.done ? "bg-signal" : "bg-card",
              )}
            />
            <div>
              <p className="font-medium">{stage.label}</p>
              <p className="text-muted-foreground">{stage.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Batch() {
  const toast = useToast();
  return (
    <Panel
      title="Batch 041"
      action={
        <Menu>
          <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Batch actions" />}>
            <MoreHorizontal />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem icon={<Copy />} onClick={() => toast.show({ title: "Batch duplicated" })}>
              Duplicate
            </MenuItem>
            <MenuItem icon={<Pause />} onClick={() => toast.show({ title: "Batch paused", tone: "warning" })}>
              Pause
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Trash2 />} destructive onClick={() => toast.show({ title: "Batch discarded" })}>
              Discard
            </MenuItem>
          </MenuContent>
        </Menu>
      }
    >
      <Progress label="Development time" value={68} showLabel />
      <div className="flex gap-2">
        <Badge tone="primary">First crack</Badge>
        <Badge>12 kg</Badge>
      </div>
    </Panel>
  );
}

function Alerts() {
  const [settings, setSettings] = useState({ crack: true, stock: true, digest: false });
  const row = (key: keyof typeof settings, label: string, description: string) => (
    <Field layout="inline" label={label} description={description} className="flex-row-reverse justify-between">
      <Switch checked={settings[key]} onCheckedChange={(on) => setSettings({ ...settings, [key]: on })} />
    </Field>
  );
  return (
    <Panel title="Notify me about">
      {row("crack", "First crack", "The moment a batch turns")}
      {row("stock", "Low stock", "When a green bean runs under 20 kg")}
      {row("digest", "Weekly report", "Every Monday at 07:00")}
    </Panel>
  );
}

function Grind() {
  const [grind, setGrind] = useState("filter");
  return (
    <Panel title="How do you brew?">
      <RadioGroup
        label="How do you brew?"
        appearance="card"
        className="gap-2.5"
        value={grind}
        onValueChange={setGrind}
        options={[
          { value: "filter", label: "Filter", description: "Medium grind, like sand" },
          { value: "espresso", label: "Espresso", description: "Fine grind, like flour" },
        ]}
      />
    </Panel>
  );
}

/** Working pieces of an imaginary coffee roastery, all built from the published components. */
export function Wall() {
  const column = "flex min-w-0 flex-col gap-4";
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className={column}>
        <Panel>
          <RoastDial />
        </Panel>
        <Batch />
      </div>
      <div className={column}>
        <Basket />
        <Team />
      </div>
      <div className={column}>
        <Alerts />
        <TastingForm />
      </div>
      <div className={column}>
        <Delivery />
        <Grind />
        <Alert tone="warning" title="Huila is running low">
          9 kg left, about 3 batches
        </Alert>
      </div>
    </div>
  );
}
