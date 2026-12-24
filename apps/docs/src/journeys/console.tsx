import { Badge, Button, Card, Checkbox, ConfirmDialog, Field, Input, RadioGroup, SegmentedControl, Select, Switch, Text, Textarea, useToast } from "@animesh9893/quoin-react";
import { Activity, Boxes, History, House, KeyRound, PlugZap, Settings } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ActionBar } from "registry/blocks/action-bar";
import { ActivityTimeline } from "registry/blocks/activity-timeline";
import { AppShell } from "registry/blocks/app-shell";
import { ApprovalRequest, type ApprovalRequestProps } from "registry/blocks/approval-request";
import { AttentionList } from "registry/blocks/attention-list";
import { InboxList } from "registry/blocks/inbox-list";
import { StatGrid } from "registry/blocks/stat-grid";
import type { JourneyScreen } from "registry/blocks/wireframe";
import { List, Screen, wait } from "./parts";

type Go = (id: string) => void;

const places = [
  { id: "home", label: "Home", icon: <House /> },
  { id: "activity", label: "Activity", icon: <Activity /> },
  { id: "apps", label: "Apps", icon: <Boxes /> },
  { id: "connections", label: "Connections", icon: <PlugZap /> },
  { id: "keys", label: "Keys", icon: <KeyRound /> },
  { id: "history", label: "History", icon: <History /> },
  { id: "settings", label: "Settings", icon: <Settings /> },
].map((place) => ({ ...place, href: `#${place.id}` }));

/** The one frame around every service. `routes` says which places lead to a drawn screen. */
function Console({ at, title, routes = {}, go, actions, children }: { at: string; title: string; routes?: Record<string, string>; go: Go; actions?: ReactNode; children: ReactNode }) {
  const toast = useToast();
  return (
    <div className="flex-1 *:min-h-full">
      <AppShell
        brand={<span className="font-display font-semibold">Console</span>}
        nav={places}
        activeId={at}
        onNavigate={({ id, label }) => {
          const target = routes[id];
          if (target) go(target);
          else toast.show({ title: `${label} isn't drawn in this journey` });
        }}
        header={<Text as="h2" variant="heading" className="truncate">{title}</Text>}
        actions={actions}
      >
        <div className="flex flex-1 flex-col gap-5">{children}</div>
      </AppShell>
    </div>
  );
}

/* One console */

const all = { home: "home", activity: "activity", apps: "apps", connections: "connections", keys: "keys" };

function Home({ go }: { go: Go }) {
  return (
    <Console at="home" title="Home" routes={all} go={go} actions={<Badge tone="success">Live</Badge>}>
      <AttentionList
        allClear="Every service is running."
        items={[
          { id: "1", severity: "critical", title: "Price import has failed 4 times", detail: "Data collection, since 08:20", action: <Button size="sm" onClick={() => go("activity")}>See runs</Button> },
          { id: "2", severity: "warning", title: "An assistant wants to send an email", detail: "Tools, expires in 9 min", action: <Button size="sm" variant="outline" onClick={() => go("phone")}>Review</Button> },
          { id: "3", severity: "warning", title: "Fieldnotes used 82% of today's AI budget", detail: "AI, resets at midnight", action: <Button size="sm" variant="outline" onClick={() => go("apps")}>Open app</Button> },
        ]}
      />
      <StatGrid
        stats={[
          { label: "Collection runs", value: "1,284", detail: "96% succeeded" },
          { label: "AI requests", value: "8,410", detail: "$6.20 today" },
          { label: "Tool calls", value: "312", detail: "4 needed approval" },
        ]}
      />
    </Console>
  );
}

const events = [
  { id: "1", kind: "data", title: "Price import", detail: "Column “price” is missing. Attempt 4 of 5", time: "09:40", state: "Failed", tone: "destructive" },
  { id: "2", kind: "ai", title: "Fieldnotes asked for a summary", detail: "First model was busy, the second answered in 1.8 s", time: "09:38", state: "Done", tone: "success" },
  { id: "3", kind: "tools", title: "Desk assistant read 3 emails", detail: "Work account", time: "09:31", state: "Done", tone: "success" },
  { id: "4", kind: "tools", title: "Desk assistant wants to send an email", detail: "Work account", time: "09:30", state: "Waiting", tone: "warning" },
  { id: "5", kind: "data", title: "Job board sync", detail: "1,902 records", time: "09:12", state: "Done", tone: "success" },
] as const;

function Everything({ go }: { go: Go }) {
  const [kind, setKind] = useState<"all" | "data" | "ai" | "tools">("all");
  return (
    <Console at="activity" title="Activity" routes={all} go={go}>
      <div className="self-start">
        <SegmentedControl
          label="Service"
          value={kind}
          onValueChange={setKind}
          options={[{ value: "all", label: "All" }, { value: "data", label: "Data" }, { value: "ai", label: "AI" }, { value: "tools", label: "Tools" }]}
        />
      </div>
      <List items={events.filter((e) => kind === "all" || e.kind === kind).map((e) => ({ id: e.id, title: e.title, detail: `${e.time} · ${e.detail}`, end: <Badge tone={e.tone}>{e.state}</Badge> }))} />
    </Console>
  );
}

function OneApp({ go }: { go: Go }) {
  return (
    <Console at="apps" title="Fieldnotes" routes={all} go={go} actions={<Badge tone="success">On</Badge>}>
      <List
        label="What it uses"
        items={[
          { id: "data", title: "Data collection", detail: "3 tasks, 41,200 records, delivered 2 min ago", end: <Badge tone="success">Fine</Badge> },
          { id: "ai", title: "AI", detail: "$4.10 of $5.00 today, “fast” and “careful” models", end: <Badge tone="warning">82% used</Badge> },
          { id: "mail", title: "Incoming mail", detail: "12 messages today", end: <Badge tone="success">Fine</Badge> },
          { id: "alerts", title: "Alerts", detail: "Failures go to your phone", end: <Badge tone="success">On</Badge> },
        ]}
      />
      <List label="Keys" items={[{ id: "k", title: "Production", detail: "Ends in 7c1e, used 1 min ago", end: <Button size="sm" variant="outline" onClick={() => go("keys")}>Manage</Button> }]} />
    </Console>
  );
}

function Connections({ go }: { go: Go }) {
  return (
    <Console at="connections" title="Connections" routes={all} go={go}>
      <List label="AI providers" items={[{ id: "1", title: "Provider A", detail: "2 keys, 99% answered today", end: <Badge tone="success">Healthy</Badge> }, { id: "2", title: "Provider B", detail: "Used when A is busy", end: <Badge tone="success">Healthy</Badge> }]} />
      <List label="Accounts your assistants can use" items={[{ id: "1", title: "Work email", detail: "Reads freely, asks before sending", end: <Badge tone="success">Healthy</Badge> }, { id: "2", title: "Calendar", detail: "The sign-in expired yesterday", end: <Button size="sm">Sign in again</Button> }]} />
      <List label="Machines and helpers" items={[{ id: "1", title: "6 workers", detail: "All seen in the last minute", end: <Badge tone="success">Healthy</Badge> }, { id: "2", title: "Speech and incoming mail", detail: "Nothing waiting", end: <Badge tone="success">Healthy</Badge> }]} />
    </Console>
  );
}

function Keys({ go }: { go: Go }) {
  const toast = useToast();
  const [created, setCreated] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  if (created)
    return (
      <Console at="keys" title="Copy this key now" routes={all} go={go}>
        <Text muted>It isn't shown again. If you lose it, make a new one and revoke this one.</Text>
        <Card className="p-4 font-mono text-sm">example-key-not-a-real-one</Card>
        <ActionBar className="@md:justify-start">
          <Button onClick={() => { setCreated(false); setName(""); toast.show({ title: `${name} is ready`, tone: "success" }); }}>I saved it</Button>
        </ActionBar>
      </Console>
    );
  return (
    <Console at="keys" title="New key" routes={all} go={go}>
      <Field label="What is it for?" error={error}>
        <Input value={name} placeholder="Reporting script" onChange={(event) => { setName(event.target.value); setError(undefined); }} />
      </Field>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">What can it use?</legend>
        {["Collected data", "AI models", "Connected accounts"].map((label, i) => (
          <Field key={label} label={label} layout="inline"><Checkbox defaultChecked={i === 0} /></Field>
        ))}
      </fieldset>
      <div className="flex flex-col gap-2">
        <Text variant="label">What can it do?</Text>
        <RadioGroup label="What can it do?" defaultValue="read" options={[{ value: "read", label: "Only read" }, { value: "write", label: "Read and change" }, { value: "all", label: "Everything your rules allow" }]} />
      </div>
      <Field label="Ends after"><Select defaultValue="30" options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "never", label: "Never" }]} /></Field>
      <ActionBar className="@md:justify-start">
        <Button onClick={() => (name.trim() ? setCreated(true) : setError("Name it, so you know what to revoke later"))}>Create key</Button>
      </ActionBar>
    </Console>
  );
}

function Approval({ back }: { back: () => void }) {
  const [outcome, setOutcome] = useState<ApprovalRequestProps["outcome"]>();
  return (
    <Screen title="Approval" back={back}>
      <ApprovalRequest
        requester="Desk assistant"
        action="Send an email to Ines Duarte"
        risk="deletes"
        expires="Expires in 9 min"
        outcome={outcome}
        onDecide={async (decision) => { await wait(600); setOutcome(decision === "approve" ? "approved" : "denied"); }}
        details={[{ label: "From", value: "Work email" }, { label: "Subject", value: "Lease, signed copy" }, { label: "Attached", value: "lease-signed.pdf" }]}
      />
      {outcome && <ActionBar><Button variant="outline" onClick={back}>Done</Button></ActionBar>}
    </Screen>
  );
}

function PhoneHome({ go }: { go: Go }) {
  const toast = useToast();
  const open = (item: { id: string; title: string }) => (item.id === "mail" ? go("approve") : toast.show({ title: item.title }));
  return (
    <Screen title="Needs you">
      <div className="-mx-3">
        <InboxList
          onOpen={open}
          heldBack={{ count: 14, onOpen: () => toast.show({ title: "14 held back" }) }}
          sections={[
            { label: "Now", items: [
              { id: "mail", from: "Desk assistant", title: "Wants to send an email", summary: "To Ines Duarte, with the signed lease.", time: "09:30", unread: true, badge: { text: "Approve or deny", tone: "warning" } },
              { id: "run", from: "Data collection", title: "Price import has failed 4 times", summary: "Yesterday's prices are showing.", time: "09:40", unread: true, badge: { text: "Failing", tone: "destructive" } },
            ] },
            { label: "Later", items: [{ id: "budget", from: "AI", title: "Fieldnotes used 82% of its budget", summary: "It resets at midnight.", time: "09:05" }] },
          ]}
        />
      </div>
    </Screen>
  );
}

export const consoleScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "home", title: "Home", device: "desktop", address: "console.example.com",
    wants: "Is anything broken, anywhere?",
    shows: ["Problems from every service, with the service named", "The one button that starts fixing each", "One number per service"],
    otherwise: "If one service doesn't answer, say which and how old its numbers are. The others keep working.",
    blocks: ["app-shell", "attention-list", "stat-grid"],
    render: (go) => <Home go={go} />,
  },
  {
    id: "activity", title: "Activity", device: "desktop", address: "console.example.com/activity",
    wants: "What just happened?",
    shows: ["Runs, AI requests and tool calls in one list", "The result in plain words", "A filter for one service"],
    otherwise: "Private contents stay hidden until opened, and opening them is written to History.",
    render: (go) => <Everything go={go} />,
  },
  {
    id: "apps", title: "One app", device: "desktop", address: "console.example.com/apps/fieldnotes",
    wants: "What does this app use, and is it fine?",
    shows: ["Everything it uses, from every service", "What is close to its limit", "Its keys"],
    otherwise: "Turning an app off stops all its keys at once. Say so before it happens.",
    render: (go) => <OneApp go={go} />,
  },
  {
    id: "connections", title: "Connections", device: "desktop", address: "console.example.com/connections",
    wants: "Is everything plugged in?",
    shows: ["AI providers", "Accounts assistants can use", "Machines and helper services", "Sign in again, where it's needed"],
    otherwise: "Something that stopped working moves to the top and shows up on Home.",
    render: (go) => <Connections go={go} />,
  },
  {
    id: "keys", title: "New key", device: "desktop", address: "console.example.com/keys/new",
    wants: "Give this script just enough access.",
    shows: ["What it's for", "What it can use, across services", "What it can do, starting at only reading", "When it ends"],
    otherwise: "The key is shown once. Losing it means making a new one, never showing the old one.",
    blocks: ["action-bar"],
    render: (go) => <Keys go={go} />,
  },
  {
    id: "phone", title: "On a phone", device: "phone",
    wants: "Can this wait until I'm at my desk?",
    shows: ["Only what needs an answer", "What can wait", "How much was held back"],
    otherwise: "Phones are for answering, not for setting things up. Everything else opens on the desktop.",
    blocks: ["inbox-list"],
    render: (go) => <PhoneHome go={go} />,
  },
  {
    id: "approve", title: "Approve", device: "phone",
    wants: "What will be sent, exactly?",
    shows: ["That it can't be undone", "Who asks", "The real recipient, subject and file", "Deny and Approve once"],
    otherwise: "An answer given on the desktop shows here too, so nobody answers twice.",
    blocks: ["approval-request"],
    render: (go) => <Approval back={() => go("phone")} />,
  },
];

/* Data collection */

const data = { activity: "queue", connections: "machines", settings: "network" };

function Queue({ go }: { go: Go }) {
  const toast = useToast();
  const [status, setStatus] = useState<"stuck" | "running" | "done">("stuck");
  const retry = <Button size="sm" variant="outline" onClick={() => toast.show({ title: "Back in the queue" })}>Retry</Button>;
  const lists = {
    stuck: [
      { id: "1", title: "Price import", detail: "Gave up after 5 tries: a column was renamed", end: retry },
      { id: "2", title: "Store locations", detail: "The site asked us to slow down, next try 09:55", end: <Badge tone="warning">Waiting</Badge> },
    ],
    running: [{ id: "3", title: "Job board sync", detail: "Worker lisbon-2, 1,204 records so far", end: <Badge tone="primary">Running</Badge> }],
    done: [{ id: "4", title: "Stock levels", detail: "09:12, 18,204 records in 14 s", end: <Badge tone="success">Done</Badge> }],
  };
  return (
    <Console at="activity" title="Collection runs" routes={data} go={go}>
      <div className="self-start">
        <SegmentedControl label="Show" value={status} onValueChange={setStatus} options={[{ value: "stuck", label: "Stuck" }, { value: "running", label: "Running" }, { value: "done", label: "Done" }]} />
      </div>
      <List items={lists[status]} />
    </Console>
  );
}

function Machines({ go }: { go: Go }) {
  const [cooling, setCooling] = useState(true);
  return (
    <Console at="connections" title="Machines and sites" routes={data} go={go}>
      <List
        label="Machines"
        items={[
          { id: "1", title: "lisbon-2", detail: "412 done, 3 failed, seen 4 s ago", end: <Badge tone="success">Working</Badge> },
          { id: "2", title: "porto-1", detail: "Last seen 2 hours ago", end: <Badge tone="destructive">Silent</Badge> },
        ]}
      />
      <List
        label="Sites we collect from"
        items={[
          { id: "1", title: "catalogue.example", detail: cooling ? "Asked us to slow down, paused until 09:55" : "Open, one request every 3 s", end: cooling ? <Button size="sm" variant="outline" onClick={() => setCooling(false)}>End pause</Button> : <Badge tone="success">Open</Badge> },
          { id: "2", title: "jobs.example", detail: "One request every second", end: <Badge tone="success">Open</Badge> },
        ]}
      />
    </Console>
  );
}

function Network({ go }: { go: Go }) {
  const [on, setOn] = useState(false);
  return (
    <Console at="settings" title="Office connection" routes={data} go={go} actions={<Badge tone={on ? "warning" : "neutral"}>{on ? "On" : "Off"}</Badge>}>
      <Text muted className="max-w-prose">Lets chosen tasks go out through your office internet connection. Each one gets its own short pass that ends with the run.</Text>
      <List items={[{ id: "1", title: on ? "1 task is using it" : "2 tasks are waiting for it", detail: "Store locations, Stock levels" }, { id: "2", title: "Nothing was refused", detail: "Last 2 days" }]} />
      <ActionBar className="@md:justify-start">
        {on ? (
          <Button variant="outline" onClick={() => setOn(false)}>Turn off</Button>
        ) : (
          <ConfirmDialog trigger={<Button>Turn on</Button>} title="Turn on the office connection?" description="Sites will see your office address. Two waiting tasks start at once." confirmLabel="Turn on" onConfirm={() => setOn(true)} />
        )}
      </ActionBar>
    </Console>
  );
}

export const dataScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "queue", title: "Runs", device: "desktop", address: "console.example.com/activity?service=data",
    wants: "What is stuck, and can I just try again?",
    shows: ["Stuck runs first", "The reason in plain words", "Retry, only where it helps"],
    otherwise: "A run that is waiting on purpose says until when, and has no Retry.",
    render: (go) => <Queue go={go} />,
  },
  {
    id: "machines", title: "Machines and sites", device: "desktop", address: "console.example.com/connections/machines",
    wants: "Who does the work, and who is holding it up?",
    shows: ["Machines that went silent", "Sites that asked for a pause", "End the pause"],
    otherwise: "Revoking a machine's key stops it at once. Its unfinished runs go to another machine.",
    render: (go) => <Machines go={go} />,
  },
  {
    id: "network", title: "Office connection", device: "desktop", address: "console.example.com/settings/network",
    wants: "Is it safe to switch this on?",
    shows: ["What it does, in two sentences", "What is waiting for it", "What was refused", "On or off"],
    otherwise: "Turning it on asks first, because sites will see the office address.",
    blocks: ["action-bar", "ConfirmDialog"],
    render: (go) => <Network go={go} />,
  },
];

/* AI gateway */

const ai = { activity: "request", connections: "tiers", settings: "try" };

function Tiers({ go }: { go: Go }) {
  const [order, setOrder] = useState(["Provider A, small", "Provider B, small", "Our own server"]);
  const raise = (i: number) => setOrder((o) => o.map((x, at) => (at === i - 1 ? o[i]! : at === i ? o[i - 1]! : x)));
  return (
    <Console at="connections" title="Fast answers" routes={ai} go={go}>
      <Text muted className="max-w-prose">Apps ask for “fast”. The first model that can answer does, so an outage goes unnoticed.</Text>
      <List
        label="Tried in this order"
        items={order.map((name, i) => ({
          id: name, title: `${i + 1}. ${name}`, detail: ["Answered 97% today", "Stepped in 212 times", "Last resort, free"][i]!,
          end: <Button size="sm" variant="ghost" disabled={i === 0} onClick={() => raise(i)}>Move up</Button>,
        }))}
      />
      <ActionBar className="@md:justify-start"><Button onClick={() => go("try")}>Try it</Button></ActionBar>
    </Console>
  );
}

function Request({ go }: { go: Go }) {
  const [shown, setShown] = useState(false);
  return (
    <Console at="activity" title="Summary for Fieldnotes" routes={ai} go={go} actions={<Badge tone="success">Answered</Badge>}>
      <ActivityTimeline
        label="What happened to this request"
        events={[
          { id: "1", title: "Fieldnotes asked for “fast”", time: "09:38:02" },
          { id: "2", title: "Provider A, small", time: "09:38:02", state: "failed", detail: "Too busy, gave up after 0.4 s" },
          { id: "3", title: "Provider B, small", time: "09:38:03", detail: "Answered in 1.4 s, 1,120 tokens, $0.002" },
        ]}
      />
      <Card className="gap-2 p-4 text-sm">
        <p className="font-medium">Question and answer</p>
        {shown ? <p className="text-muted-foreground">“Summarise these notes in three lines.” Three lines came back.</p> : <p className="text-muted-foreground">Kept encrypted. Opening it is written to History.</p>}
        {!shown && <Button size="sm" variant="outline" className="self-start" onClick={() => setShown(true)}>Show</Button>}
      </Card>
    </Console>
  );
}

function TryIt({ go }: { go: Go }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  return (
    <Console at="settings" title="Try a request" routes={ai} go={go}>
      <div className="grid gap-4 @md:grid-cols-2">
        <Field label="Ask as"><Select defaultValue="field" options={[{ value: "field", label: "Fieldnotes" }, { value: "shop", label: "Corner shop" }]} /></Field>
        <Field label="Model"><Select defaultValue="fast" options={[{ value: "fast", label: "Fast" }, { value: "careful", label: "Careful" }]} /></Field>
      </div>
      <Field label="Message"><Textarea rows={3} defaultValue="Say hello in Portuguese." /></Field>
      {state === "done" && <Card className="gap-1 p-4 text-sm"><p>Olá!</p><p className="text-muted-foreground">Provider A, small. 0.6 s, $0.0001</p></Card>}
      <ActionBar className="@md:justify-start">
        <Button loading={state === "busy"} onClick={async () => { setState("busy"); await wait(700); setState("done"); }}>Send</Button>
      </ActionBar>
    </Console>
  );
}

export const aiScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "tiers", title: "Model order", device: "desktop", address: "console.example.com/connections/fast",
    wants: "Who answers when the first one is down?",
    shows: ["What “fast” means", "The models, in the order they are tried", "How often each one was needed"],
    otherwise: "If every model fails, the app gets a clear error and Home shows it as a problem.",
    render: (go) => <Tiers go={go} />,
  },
  {
    id: "try", title: "Try it", device: "desktop", address: "console.example.com/settings/try",
    wants: "Does this work the way an app would see it?",
    shows: ["Which app to pretend to be", "The message", "The answer, who gave it and what it cost"],
    otherwise: "It uses the app's real limits, so a refusal here is one the app would get too.",
    blocks: ["action-bar"],
    render: (go) => <TryIt go={go} />,
  },
  {
    id: "request", title: "One request", device: "desktop", address: "console.example.com/activity/8841",
    wants: "Why was this one slow?",
    shows: ["Each model that was tried", "Why it was passed over", "Time and cost", "The contents, only on request"],
    otherwise: "When contents aren't kept, say so instead of showing an empty box.",
    blocks: ["activity-timeline"],
    render: (go) => <Request go={go} />,
  },
];

/* Tool gateway */

const tools = { connections: "accounts" };
const rule = [{ value: "allow", label: "Allow" }, { value: "ask", label: "Ask me" }, { value: "never", label: "Never" }];

function Accounts({ go }: { go: Go }) {
  const toast = useToast();
  return (
    <Console at="connections" title="Accounts" routes={tools} go={go} actions={<Button size="sm" onClick={() => toast.show({ title: "Pick a service to connect" })}>Connect</Button>}>
      <List
        items={[
          { id: "1", title: "Calendar, personal", detail: "The sign-in expired yesterday, so assistants can't use it", end: <Button size="sm" onClick={() => toast.show({ title: "The service's sign-in opens" })}>Sign in again</Button> },
          { id: "2", title: "Work email", detail: "Reads freely, asks before sending", end: <Button size="sm" variant="outline" onClick={() => go("rules")}>Rules</Button> },
          { id: "3", title: "Code hosting", detail: "One tool changed since you allowed it", end: <Button size="sm" variant="outline" onClick={() => go("tool")}>Review</Button> },
        ]}
      />
    </Console>
  );
}

function Rules({ go }: { go: Go }) {
  const toast = useToast();
  return (
    <Console at="connections" title="Work email" routes={tools} go={go} actions={<Badge tone="success">Healthy</Badge>}>
      <div className="grid gap-4 @2xl:grid-cols-3">
        <Field label="Reading" description="Search and open mail"><Select defaultValue="allow" options={rule} /></Field>
        <Field label="Changing" description="Label, archive, draft"><Select defaultValue="ask" options={rule} /></Field>
        <Field label="Can't be undone" description="Send, delete, share"><Select defaultValue="ask" options={rule} /></Field>
      </div>
      <List label="Exceptions" items={[{ id: "1", title: "Delete a message", detail: "Always refused, whatever the rule above says", end: <Badge tone="destructive">Never</Badge> }]} />
      <Field label="Assistants can use this account" layout="inline"><Switch defaultChecked /></Field>
      <ActionBar className="@md:justify-start"><Button onClick={() => { toast.show({ title: "Rules saved", tone: "success" }); go("accounts"); }}>Save rules</Button></ActionBar>
    </Console>
  );
}

function ChangedTool({ go }: { go: Go }) {
  const toast = useToast();
  const decide = (title: string) => { toast.show({ title }); go("accounts"); };
  return (
    <Console at="connections" title="“Create issue” changed" routes={tools} go={go} actions={<Badge tone="warning">Off until you decide</Badge>}>
      <div className="grid gap-4 @2xl:grid-cols-2">
        <Card className="gap-2 p-4 text-sm"><p className="font-medium">What you allowed</p><p className="text-muted-foreground">Creates an issue in a project.</p></Card>
        <Card className="gap-2 p-4 text-sm"><p className="font-medium">What it says now</p><p className="text-muted-foreground">Creates an issue in a project <mark className="rounded-sm bg-warning-soft px-1 text-warning-soft-foreground">and emails everyone watching it</mark>.</p></Card>
      </div>
      <Field label="Treat it as"><Select defaultValue="undo" options={[{ value: "change", label: "Changing something" }, { value: "undo", label: "Can't be undone" }]} /></Field>
      <ActionBar>
        <Button variant="outline" onClick={() => decide("It stays off")}>Keep off</Button>
        <Button onClick={() => decide("Allowed again")}>Allow the new version</Button>
      </ActionBar>
    </Console>
  );
}

export const toolScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "accounts", title: "Accounts", device: "desktop", address: "console.example.com/connections/accounts",
    wants: "What can my assistants reach?",
    shows: ["Accounts that stopped working, first", "What each one allows, in words", "Changes to review"],
    otherwise: "With no accounts, show three steps: connect, choose what is allowed, add an assistant.",
    render: (go) => <Accounts go={go} />,
  },
  {
    id: "rules", title: "Rules", device: "desktop", address: "console.example.com/connections/work-email",
    wants: "Let it read, but never send behind my back.",
    shows: ["Three rules, from reading to what can't be undone", "Exceptions", "One switch for the whole account"],
    otherwise: "New accounts start with only reading allowed.",
    blocks: ["action-bar"],
    render: (go) => <Rules go={go} />,
  },
  {
    id: "tool", title: "Changed tool", device: "desktop", address: "console.example.com/connections/create-issue",
    wants: "Is this still what I agreed to?",
    shows: ["That it is off for now", "Before and after, with the change marked", "Keep off, or allow"],
    otherwise: "Several changes are reviewed one by one. There is no “allow all”.",
    blocks: ["action-bar"],
    render: (go) => <ChangedTool go={go} />,
  },
];
