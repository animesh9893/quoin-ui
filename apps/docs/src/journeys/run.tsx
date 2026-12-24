import { Badge, Button, useToast } from "@animesh9893/quoin-react";
import { useEffect, useState } from "react";
import { ActionBar } from "registry/blocks/action-bar";
import { ActivityTimeline } from "registry/blocks/activity-timeline";
import { AttentionList } from "registry/blocks/attention-list";
import { LogViewer, type LogLine } from "registry/blocks/log-viewer";
import { StatGrid } from "registry/blocks/stat-grid";
import type { JourneyScreen } from "registry/blocks/wireframe";
import { Screen } from "./parts";

function Overview({ go }: { go: (id: string) => void }) {
  const toast = useToast();
  return (
    <Screen title="Today" actions={<Badge tone="success">Live</Badge>}>
      <AttentionList
        allClear="Every task ran on time in the last 24 hours."
        items={[
          { id: "1", severity: "critical", title: "Price import has failed 4 times", detail: "Since 08:20. The shop is showing yesterday's prices.", action: <Button size="sm" onClick={() => go("run")}>Open run</Button> },
          { id: "2", severity: "warning", title: "catalogue.example is slowing us down", detail: "Too many requests. Paused until 09:55.", action: <Button size="sm" variant="outline" onClick={() => toast.show({ title: "Limit lowered to 20 a minute" })}>Lower limit</Button> },
        ]}
      />
      <StatGrid
        stats={[
          { label: "Runs", value: "1,284", detail: "Average 14 s" },
          { label: "Succeeded", value: "96.1%", change: { text: "−2.4%", direction: "worse" } },
          { label: "Waiting", value: "37", detail: "Oldest 40 s" },
        ]}
      />
    </Screen>
  );
}

const script: ReadonlyArray<Pick<LogLine, "level" | "text">> = [
  { level: "info", text: "Run started on worker lisbon-2, attempt 4 of 5" },
  { level: "info", text: "Fetching https://catalogue.example/prices.csv" },
  { level: "warning", text: "Slow response: 6.2 s" },
  { level: "info", text: "Read 18,204 rows" },
  { level: "error", text: "Column “price” is missing. Found “unit_price” instead." },
  { level: "info", text: "Nothing was saved" },
];

function Run({ go }: { go: (id: string) => void }) {
  const [count, setCount] = useState(2);
  const running = count < script.length;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setCount(count + 1), 900);
    return () => clearTimeout(timer);
  }, [count, running]);
  return (
    <Screen
      title="Price import"
      back={() => go("overview")}
      actions={<Badge tone={running ? "primary" : "destructive"}>{running ? "Running" : "Failed"}</Badge>}
    >
      <div className="grid gap-6 @3xl:grid-cols-[14rem_minmax(0,1fr)]">
        <ActivityTimeline
          label="Run progress"
          events={[
            { id: "1", title: "Started", time: "09:40" },
            { id: "2", title: "Downloaded", state: count > 3 ? "done" : "current" },
            { id: "3", title: "Check columns", state: count > 4 ? "failed" : "next", detail: count > 4 ? "“price” was renamed" : undefined },
            { id: "4", title: "Save prices", state: "next" },
          ]}
        />
        <LogViewer label="Run log" live={running} lines={script.slice(0, count).map((line, i) => ({ ...line, id: String(i), time: `09:40:0${i + 1}` }))} />
      </div>
      <ActionBar>
        <Button disabled={running} onClick={() => go("fixed")}>Fix and retry</Button>
      </ActionBar>
    </Screen>
  );
}

export const runScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "overview", title: "Overview", device: "desktop", address: "console.example.com",
    wants: "Is anything broken?",
    shows: ["Problems, with what they affect", "The way to fix each one", "The numbers"],
    otherwise: "With no problems, one line says all is clear. If updates stop arriving, replace “Live” with how old the numbers are.",
    blocks: ["attention-list", "stat-grid", "app-shell"],
    render: (go) => <Overview go={go} />,
  },
  {
    id: "run", title: "Failed run", device: "desktop", address: "console.example.com/runs/8841",
    wants: "Where did it go wrong?",
    shows: ["The state", "The step that failed, in plain words", "The log, following new lines", "Fix and retry"],
    otherwise: "Scrolling up stops the log from moving. “Problems” hides everything that went fine.",
    blocks: ["activity-timeline", "log-viewer"],
    render: (go) => <Run go={go} />,
  },
  {
    id: "fixed", title: "Fixed", device: "desktop", address: "console.example.com",
    wants: "Did that work?",
    shows: ["That all is clear", "The numbers, recovering"],
    otherwise: "If the retry fails too, the problem returns to the list with the new reason.",
    blocks: ["attention-list", "stat-grid"],
    render: (go) => (
      <Screen title="Today" actions={<Badge tone="success">Live</Badge>}>
        <AttentionList items={[]} allClear="Price import ran at 09:44 and saved 18,204 prices." />
        <StatGrid
          stats={[
            { label: "Runs", value: "1,285", detail: "Average 14 s" },
            { label: "Succeeded", value: "96.2%", change: { text: "+0.1%", direction: "better" } },
            { label: "Waiting", value: "12", detail: "Oldest 8 s" },
          ]}
        />
        <ActionBar className="@md:justify-start">
          <Button variant="outline" onClick={() => go("overview")}>Start over</Button>
        </ActionBar>
      </Screen>
    ),
  },
];
