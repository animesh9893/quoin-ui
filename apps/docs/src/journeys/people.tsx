import { Alert, Badge, Button, Card, SegmentedControl, Text, Textarea, useToast } from "@animesh9893/quoin-react";
import { useState } from "react";
import { ActionBar } from "registry/blocks/action-bar";
import { ActivityTimeline } from "registry/blocks/activity-timeline";
import { AttentionList } from "registry/blocks/attention-list";
import { StatGrid } from "registry/blocks/stat-grid";
import type { JourneyScreen } from "registry/blocks/wireframe";
import { List, Screen, wait } from "./parts";

type Go = (id: string) => void;

/* Job search */

function Search({ go }: { go: Go }) {
  return (
    <Screen title="Good morning, Mara">
      <List label="Needs you" items={[{ id: "1", title: "Two questions from Northwind Studio", detail: "The application waits for your answers", end: <Button size="sm" onClick={() => go("applications")}>Answer</Button> }]} />
      <List label="News" items={[{ id: "1", title: "Fenwick Health wants to talk", detail: "They suggest Thursday at 10:00", end: <Badge tone="success">Interview</Badge> }, { id: "2", title: "Harbour Rail said no", detail: "Yesterday", end: <Badge>Closed</Badge> }]} />
      <ActionBar><Button onClick={() => go("applications")}>See 24 new jobs</Button></ActionBar>
    </Screen>
  );
}

function Applications({ go }: { go: Go }) {
  const [group, setGroup] = useState<"you" | "sent" | "closed">("you");
  const lists = {
    you: [
      { id: "1", title: "Product designer", detail: "Northwind Studio · 2 questions", end: <Badge tone="warning">Answer</Badge> },
      { id: "2", title: "UX designer", detail: "Alder Bank · tick a box to prove you're human", end: <Badge tone="warning">Take over</Badge> },
    ],
    sent: [{ id: "3", title: "Senior UX designer", detail: "Fenwick Health · sent Monday", end: <Badge tone="success">Interview</Badge> }],
    closed: [{ id: "4", title: "Design lead", detail: "Harbour Rail · 12 days", end: <Badge>No</Badge> }],
  };
  return (
    <Screen title="Applications" back={() => go("home")}>
      <SegmentedControl label="Show" fullWidth value={group} onValueChange={setGroup} options={[{ value: "you", label: "Needs you" }, { value: "sent", label: "Sent" }, { value: "closed", label: "Closed" }]} />
      <List items={lists[group]} />
    </Screen>
  );
}

function Plan() {
  const toast = useToast();
  return (
    <Screen title="Plan and credits">
      <StatGrid stats={[{ label: "Left to use", value: "38", detail: "6 are held for queued applications" }, { label: "This month", value: "26", detail: "Resets on 1 March" }, { label: "Never expire", value: "12", detail: "From packs and invites" }]} />
      <Text muted>One credit sends one application. Practice runs are free.</Text>
      <List label="Payments" items={[{ id: "1", title: "Monthly plan", detail: "1 February, €12.00", end: <Badge tone="success">Paid</Badge> }]} />
      <ActionBar className="@md:justify-start">
        <Button onClick={() => toast.show({ title: "The payment page opens" })}>Buy 20 credits, €8.00</Button>
        <Button variant="outline" onClick={() => toast.show({ title: "Plans, side by side" })}>Change plan</Button>
      </ActionBar>
    </Screen>
  );
}

export const searchScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "home", title: "Home", device: "phone",
    wants: "Did anything happen, and is it my turn?",
    shows: ["What waits for an answer", "News from employers", "New jobs, on the main button"],
    otherwise: "Before setup is finished, the next setup step takes the place of all of this.",
    blocks: ["action-bar"],
    render: (go) => <Search go={go} />,
  },
  {
    id: "applications", title: "Applications", device: "phone",
    wants: "Where does each one stand?",
    shows: ["Those that need you, first", "What each one needs, in words", "Sent, then closed"],
    otherwise: "From here it continues as “Let software do a task for you” on the Wireframes page.",
    render: (go) => <Applications go={go} />,
  },
  {
    id: "plan", title: "Plan and credits", device: "desktop", address: "example.com/plan",
    wants: "How many can I still send?",
    shows: ["Credits left", "What a credit does", "What was paid", "Buy more, with the price on the button"],
    otherwise: "A payment that isn't confirmed yet says so. Credits never appear before the money does.",
    blocks: ["stat-grid", "action-bar"],
    render: () => <Plan />,
  },
];

/* Phone assistant */

function Held({ go }: { go: Go }) {
  const [rescued, setRescued] = useState(false);
  return (
    <Screen title="Held back">
      <Text variant="small" muted>14 today. Nothing is ever deleted.</Text>
      <List items={[
        { id: "1", title: "Your parcel is delayed", detail: "Looked like advertising from a shop", end: rescued ? <Badge tone="success">In your inbox</Badge> : <Button size="sm" variant="outline" onClick={() => setRescued(true)}>Rescue</Button> },
        { id: "2", title: "20% off garden chairs", detail: "Advertising", end: <Badge>Noise</Badge> },
      ]} />
      {rescued && <Alert title="Always let this shop through?">You rescued it, so a rule could do it next time.</Alert>}
      <ActionBar><Button disabled={!rescued} onClick={() => go("rule")}>Make a rule</Button></ActionBar>
    </Screen>
  );
}

function Rule({ go }: { go: Go }) {
  const toast = useToast();
  return (
    <Screen title="New rule" back={() => go("held")}>
      <Card className="gap-1 p-4 text-sm"><p className="font-medium">Mail about parcels always reaches me</p><p className="text-muted-foreground">From: any shop. Advertising is still held back.</p></Card>
      <List label="It would have changed this week" items={[{ id: "1", title: "3 messages let through", detail: "All about parcels" }, { id: "2", title: "0 advertisements let through", detail: "Good sign" }]} />
      <ActionBar>
        <Button variant="outline" onClick={() => go("held")}>Not now</Button>
        <Button onClick={() => { toast.show({ title: "Rule is on", tone: "success" }); go("chat"); }}>Turn on</Button>
      </ActionBar>
    </Screen>
  );
}

function Chat() {
  const [state, setState] = useState<"ready" | "busy" | "live">("ready");
  return (
    <Screen title="Fix the opening hours" actions={<Badge tone={state === "live" ? "success" : "warning"}>{state === "live" ? "Live" : "Not live"}</Badge>}>
      <p className="ml-auto max-w-[80%] rounded-xl bg-muted px-3 py-2 text-sm">Sunday should say closed.</p>
      <p className="text-sm">Done. The website now says “Closed” on Sunday. I changed one file.</p>
      <ActivityTimeline label="Progress" events={[{ id: "1", title: "Changed", detail: "1 file, 1 line" }, { id: "2", title: "Tests passed", detail: "48 of 48" }, { id: "3", title: "Live for visitors", state: state === "live" ? "done" : "next" }]} />
      {state === "ready" && <Text variant="small" muted>If the website stops answering, the old version comes back by itself.</Text>}
      {state !== "live" && <ActionBar><Button loading={state === "busy"} onClick={async () => { setState("busy"); await wait(900); setState("live"); }}>Put it live</Button></ActionBar>}
    </Screen>
  );
}

export const assistantScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "held", title: "Held back", device: "phone",
    wants: "Did it hide something important?",
    shows: ["How much was held back, and that nothing is deleted", "Why, for each one", "Rescue"],
    otherwise: "A rescue also teaches it, and offers a rule.",
    blocks: ["action-bar"],
    render: (go) => <Held go={go} />,
  },
  {
    id: "rule", title: "Make a rule", device: "phone",
    wants: "Will this let the noise back in?",
    shows: ["The rule as a sentence", "What it would have changed this week", "Not now and Turn on"],
    otherwise: "If it clashes with another rule, show which one wins before turning it on.",
    blocks: ["action-bar"],
    render: (go) => <Rule go={go} />,
  },
  {
    id: "chat", title: "Get work done", device: "phone",
    wants: "Can I fix this from the bus?",
    shows: ["The request and the answer", "What changed and whether tests passed", "Put it live"],
    otherwise: "Without a test result, say so above the button. Going live asks for a code first.",
    blocks: ["activity-timeline", "action-bar"],
    render: () => <Chat />,
  },
];

/* School */

function Register({ go }: { go: Go }) {
  const [away, setAway] = useState<ReadonlyArray<string>>([]);
  const names = ["Ana Reis", "Bruno Costa", "Clara Nunes", "Diogo Pinto", "Eva Rocha", "Filipe Sousa", "Gil Matos", "Helena Dias"];
  return (
    <Screen title="7B, Tuesday" actions={<Badge>{names.length - away.length} of {names.length}</Badge>}>
      <Text variant="small" muted>Everyone starts as here. Tap who is away.</Text>
      <List items={names.map((name) => {
        const isAway = away.includes(name);
        return { id: name, title: name, detail: isAway ? "Family is told when you save" : "Here", end: <Button size="sm" variant={isAway ? "primary" : "outline"} aria-pressed={isAway} aria-label={`${name} is away`} onClick={() => setAway(isAway ? away.filter((n) => n !== name) : [...away, name])}>Away</Button> };
      })} />
      <ActionBar><Button onClick={() => go("today")}>{away.length ? `Save, ${away.length} away` : "Save, everyone is here"}</Button></ActionBar>
    </Screen>
  );
}

function Today({ go }: { go: Go }) {
  const toast = useToast();
  return (
    <Screen title="Today">
      <AttentionList allClear="Every class is marked." items={[
        { id: "1", severity: "warning", title: "Diogo Pinto is away for the third day", detail: "7B, no message from the family", action: <Button size="sm" onClick={() => go("student")}>Open</Button> },
        { id: "2", severity: "warning", title: "9A isn't marked yet", detail: "The lesson started 40 minutes ago", action: <Button size="sm" variant="outline" onClick={() => toast.show({ title: "The teacher was reminded" })}>Remind</Button> },
      ]} />
      <StatGrid stats={[{ label: "Here today", value: "412", detail: "of 431" }, { label: "Classes marked", value: "17", detail: "of 18" }, { label: "Marks to enter", value: "3", detail: "Due Friday" }]} />
    </Screen>
  );
}

function Student({ go }: { go: Go }) {
  const [writing, setWriting] = useState(false);
  const toast = useToast();
  return (
    <Screen title="Diogo Pinto" back={() => go("today")} actions={<Badge tone="warning">Away, day 3</Badge>}>
      <div className="grid gap-5 @3xl:grid-cols-2">
        <List label="Family" items={[{ id: "1", title: "Rita Pinto", detail: "Mother, prefers messages" }]} />
        <List label="This term" items={[{ id: "1", title: "Here 91% of days", detail: "Class average is 95%" }, { id: "2", title: "Maths 14, Science 16", detail: "Out of 20" }]} />
      </div>
      {writing && <Textarea aria-label="Message to Rita Pinto" rows={3} defaultValue="Hello Rita, Diogo has been away since Friday. Is everything all right?" />}
      <ActionBar className="@md:justify-start">
        <Button onClick={() => { if (writing) toast.show({ title: "Sent to Rita Pinto", tone: "success" }); setWriting(!writing); }}>{writing ? "Send to Rita Pinto" : "Write to the family"}</Button>
      </ActionBar>
    </Screen>
  );
}

export const schoolScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "register", title: "Take attendance", device: "phone",
    wants: "Thirty names, one minute.",
    shows: ["The class and how many are here", "Everyone as here, tap who is away", "Save, with the count"],
    otherwise: "Without a connection it is kept on the phone and sent later. Say which of the two happened.",
    blocks: ["action-bar"],
    render: (go) => <Register go={go} />,
  },
  {
    id: "today", title: "Today", device: "desktop", address: "school.example.com",
    wants: "Who should I worry about?",
    shows: ["Children away without a message", "Classes not marked", "The numbers"],
    otherwise: "On holidays, say when school starts again instead of showing zeros.",
    blocks: ["attention-list", "stat-grid"],
    render: (go) => <Today go={go} />,
  },
  {
    id: "student", title: "One student", device: "desktop", address: "school.example.com/students/diogo-pinto",
    wants: "Who do I call, and what should I know first?",
    shows: ["Why you are here", "The family and how they like to be reached", "Attendance and marks", "Write to them"],
    otherwise: "People only see students of their own school and classes. Others don't appear at all.",
    blocks: ["action-bar"],
    render: (go) => <Student go={go} />,
  },
];
