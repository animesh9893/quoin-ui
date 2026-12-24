import { Badge, Button, Text, useToast } from "@animesh9893/quoin-react";
import { useState } from "react";
import { ActionBar } from "registry/blocks/action-bar";
import { ApprovalRequest, type ApprovalRequestProps } from "registry/blocks/approval-request";
import { InboxList } from "registry/blocks/inbox-list";
import type { JourneyScreen } from "registry/blocks/wireframe";
import { Screen, wait } from "./parts";

function InboxScreen({ go }: { go: (id: string) => void }) {
  const toast = useToast();
  return (
    <Screen title="Inbox">
      <div className="-mx-3">
        <InboxList
          onOpen={(item) => (item.id === "disk" ? go("item") : toast.show({ title: item.title }))}
          heldBack={{ count: 14, onOpen: () => toast.show({ title: "14 newsletters and receipts" }) }}
          sections={[
            {
              label: "Needs you",
              items: [
                { id: "disk", from: "Server monitor", title: "Payments server disk is 91% full", summary: "It will run out in about 3 hours. Clearing old logs would free 40 GB.", time: "09:41", unread: true, badge: { text: "Critical", tone: "destructive" } },
                { id: "lease", from: "Ines Duarte", title: "Lease needs your signature", summary: "Sign before Friday to keep the current rent.", time: "08:15", unread: true },
              ],
            },
            {
              label: "Everything else",
              items: [
                { id: "backup", from: "Backup job", title: "Nightly backup finished", summary: "All 6 databases, 12 GB.", time: "03:02" },
                { id: "tomas", from: "Tomas Reid", title: "Photos from Saturday", summary: "Sent you 18 photos.", time: "Yesterday" },
              ],
            },
          ]}
        />
      </div>
    </Screen>
  );
}

function Item({ go }: { go: (id: string) => void }) {
  const toast = useToast();
  return (
    <Screen title="Alert" back={() => go("inbox")}>
      <div className="flex flex-col gap-2">
        <Badge tone="destructive">Critical</Badge>
        <Text as="h3" variant="title">Payments server disk is 91% full</Text>
        <Text muted>It will run out in about 3 hours. Payments stop working when it does.</Text>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm [&_dt]:text-muted-foreground">
        <dt>Server</dt>
        <dd>payments-1</dd>
        <dt>Started</dt>
        <dd>09:12, seen 7 times</dd>
        <dt>Biggest folder</dt>
        <dd>/var/log, 43 GB</dd>
      </dl>
      <div className="text-sm">
        <p className="font-medium">Why it's at the top</p>
        <p className="text-muted-foreground">The server reports it as critical, and payments depend on it.</p>
        <div className="mt-2 flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => toast.show({ title: "Thanks, noted" })}>That's right</Button>
          <Button variant="ghost" size="sm" onClick={() => toast.show({ title: "We'll rank these lower" })}>Not important</Button>
        </div>
      </div>
      <ActionBar className="flex-col *:flex-none">
        <Button onClick={() => go("approve")}>See the suggested fix</Button>
        <Button variant="outline" onClick={() => toast.show({ title: "Back in an hour" })}>Remind me in an hour</Button>
      </ActionBar>
    </Screen>
  );
}

function Approve({ go }: { go: (id: string) => void }) {
  const [outcome, setOutcome] = useState<ApprovalRequestProps["outcome"]>();
  return (
    <Screen title="Approval" back={() => go("item")}>
      <ApprovalRequest
        requester="Assistant, for this alert"
        action="Delete logs older than 30 days"
        risk="deletes"
        expires="Expires in 9 min"
        outcome={outcome}
        onDecide={async (decision) => {
          await wait(800);
          setOutcome(decision === "approve" ? "approved" : "denied");
        }}
        details={[
          { label: "Server", value: "payments-1" },
          { label: "Command", value: "find /var/log -name '*.gz' -mtime +30 -delete" },
          { label: "Frees", value: "about 40 GB" },
        ]}
      />
      {outcome && (
        <ActionBar>
          <Button variant="outline" onClick={() => go("inbox")}>Back to inbox</Button>
        </ActionBar>
      )}
    </Screen>
  );
}

export const alertScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "inbox", title: "Inbox", device: "phone",
    wants: "Do I have to do anything right now?",
    shows: ["What needs you, with the count", "What is wanted, in one line", "Everything else", "How much was held back"],
    otherwise: "“Nothing needs you” is a good result, so say it. If loading fails, keep the last list and say how old it is.",
    blocks: ["inbox-list"],
    render: (go) => <InboxScreen go={go} />,
  },
  {
    id: "item", title: "Alert", device: "phone",
    wants: "How bad is it, and what can I do?",
    shows: ["How serious it is", "What happens if you do nothing", "The facts", "Why it was ranked this high", "The fix"],
    otherwise: "With no suggested fix, the main button opens the source. If it resolved itself, say when.",
    render: (go) => <Item go={go} />,
  },
  {
    id: "approve", title: "Approve", device: "phone",
    wants: "What will this do, exactly?",
    shows: ["The risk", "The action in plain words", "The exact command", "Deny and Approve once"],
    otherwise: "After an answer or a timeout the buttons go, so nobody approves twice.",
    blocks: ["approval-request"],
    render: (go) => <Approve go={go} />,
  },
];
